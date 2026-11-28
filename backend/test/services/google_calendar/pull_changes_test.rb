require "test_helper"

module GoogleCalendar
  class PullChangesTest < ActiveSupport::TestCase
    setup do
      @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
      @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
      @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
      @prev_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
      ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
      Colors.clear_cache!
      Rails.cache.write(
        Colors::CACHE_KEY,
        { event: Colors::CLASSIC_EVENT, calendar: Colors::CLASSIC_CALENDAR },
        expires_in: Colors::CACHE_TTL
      )

      @user = User.create!(clerk_user_id: "user_pull_#{SecureRandom.hex(4)}")
      @connection = GoogleCalendarConnection.create!(
        user: @user,
        refresh_token: "1//refresh",
        access_token: "ya29.valid",
        access_token_expires_at: 1.hour.from_now,
        calendar_id: "primary"
      )
    end

    teardown do
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
      ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
      Colors.clear_cache!
    end

    test "returns skipped when no connection" do
      other = User.create!(clerk_user_id: "user_pull_none_#{SecureRandom.hex(4)}")
      assert_equal :skipped_no_connection, PullChanges.call(user: other)
    end

    test "dry_run short-circuits before API" do
      assert_equal :dry_run_noop, PullChanges.call(user: @user, dry_run: true)
    end

    test "imports new Google events into schedule items for monthly calendar" do
      event = timed_event(
        id: "evt_import_1",
        etag: "\"e1\"",
        summary: "Dentist",
        start_at: "2026-11-28T15:00:00-08:00",
        end_at: "2026-11-28T16:00:00-08:00",
        color_id: "4"
      )

      captured = {}
      result = nil
      with_fake_events_list(
        { "items" => [ event ], "nextSyncToken" => "sync_abc" },
        captured,
        calendar_list: { "backgroundColor" => "#16a765", "colorId" => "8" }
      ) do
        result = PullChanges.call(user: @user)
      end

      assert_equal :ok, result[:status]
      assert_equal 1, result[:created]
      assert_equal 0, result[:updated]
      assert_equal "primary", captured[:calendar_id]
      assert_equal "ya29.valid", captured[:access_token]

      @connection.reload
      assert_equal "sync_abc", @connection.sync_token
      assert_not_nil @connection.last_pulled_at
      assert_equal "#16A765", @connection.calendar_background_color

      day = @user.days.find_by!(date: Date.new(2026, 11, 28))
      item = day.schedule_items.find_by!(google_event_id: "evt_import_1")
      assert_equal "Dentist", item.title
      assert_equal "15:00", item.starts_at
      assert_equal "16:00", item.ends_at
      assert_equal "google", item.sync_origin
      assert_equal "\"e1\"", item.google_etag
      assert_equal "#FF887C", item.category_color
    end

    test "imports calendar backgroundColor when event has no colorId" do
      event = timed_event(
        id: "evt_cal_color",
        etag: "\"c1\"",
        summary: "No event color",
        start_at: "2026-11-28T12:00:00-08:00",
        end_at: "2026-11-28T12:30:00-08:00"
      )

      with_fake_events_list(
        { "items" => [ event ], "nextSyncToken" => "sync_cal" },
        {},
        calendar_list: { "backgroundColor" => "#9fc6e8", "colorId" => "15" }
      ) do
        PullChanges.call(user: @user)
      end

      item = ScheduleItem.joins(:day).find_by!(days: { user_id: @user.id }, google_event_id: "evt_cal_color")
      assert_equal "#9FC6E8", item.category_color
    end

    test "paginates until nextPageToken is exhausted" do
      page1 = {
        "items" => [
          timed_event(
            id: "evt_p1",
            etag: "\"p1\"",
            summary: "Page one",
            start_at: "2026-11-28T09:00:00-08:00",
            end_at: "2026-11-28T09:30:00-08:00"
          )
        ],
        "nextPageToken" => "page_2"
      }
      page2 = {
        "items" => [
          timed_event(
            id: "evt_p2",
            etag: "\"p2\"",
            summary: "Page two",
            start_at: "2026-11-28T11:00:00-08:00",
            end_at: "2026-11-28T11:30:00-08:00"
          )
        ],
        "nextSyncToken" => "sync_pages"
      }

      captured = { calls: [] }
      result = nil
      with_fake_events_list([ page1, page2 ], captured) do
        result = PullChanges.call(user: @user)
      end

      assert_equal 2, result[:created]
      assert_equal 2, captured[:calls].size
      assert_nil captured[:calls][0][:page_token]
      assert_equal "page_2", captured[:calls][1][:page_token]

      day = @user.days.find_by!(date: Date.new(2026, 11, 28))
      assert day.schedule_items.exists?(google_event_id: "evt_p1")
      assert day.schedule_items.exists?(google_event_id: "evt_p2")
    end

    test "google wins overwrites conflicting local schedule item" do
      day = @user.days.create!(date: Date.new(2026, 11, 28), wake_at: "07:00", bed_at: "22:00")
      item = day.schedule_items.create!(
        title: "Local title",
        starts_at: "10:00",
        ends_at: "10:30",
        google_event_id: "evt_conflict",
        google_etag: "\"old\"",
        google_synced_at: 2.hours.ago,
        sync_origin: "habit"
      )
      item.update_columns(updated_at: 1.hour.ago, title: "Habit edited")

      event = timed_event(
        id: "evt_conflict",
        etag: "\"new\"",
        summary: "Google title",
        start_at: "2026-11-28T10:00:00-08:00",
        end_at: "2026-11-28T11:00:00-08:00"
      )

      result = nil
      with_fake_events_list({ "items" => [ event ], "nextSyncToken" => "sync_c" }) do
        result = PullChanges.call(user: @user)
      end
      assert_equal 1, result[:updated]

      item.reload
      assert_equal "Google title", item.title
      assert_equal "11:00", item.ends_at
      assert_equal "google", item.sync_origin
      assert_equal "\"new\"", item.google_etag
    end

    test "cancelled Google event destroys linked schedule item" do
      day = @user.days.create!(date: Date.new(2026, 11, 28), wake_at: "07:00", bed_at: "22:00")
      day.schedule_items.create!(
        title: "Gone",
        starts_at: "12:00",
        ends_at: "12:30",
        google_event_id: "evt_del",
        google_etag: "\"d1\"",
        sync_origin: "google",
        google_synced_at: Time.current
      )

      cancelled = {
        "id" => "evt_del",
        "status" => "cancelled",
        "etag" => "\"d2\""
      }

      result = nil
      with_fake_events_list({ "items" => [ cancelled ], "nextSyncToken" => "sync_d" }) do
        result = PullChanges.call(user: @user)
      end
      assert_equal 1, result[:deleted]

      refute ScheduleItem.exists?(google_event_id: "evt_del")
    end

    test "GoogleCalendarPollJob persists via PullChanges" do
      event = timed_event(
        id: "evt_job",
        etag: "\"j1\"",
        summary: "From job",
        start_at: "2026-11-29T08:00:00-08:00",
        end_at: "2026-11-29T08:45:00-08:00"
      )

      with_fake_events_list({ "items" => [ event ], "nextSyncToken" => "sync_job" }) do
        GoogleCalendarPollJob.perform_now(@user.id)
      end

      item = ScheduleItem.joins(:day).find_by!(days: { user_id: @user.id }, google_event_id: "evt_job")
      assert_equal "From job", item.title
      assert_equal Date.new(2026, 11, 29), item.day.date
    end

    test "expired syncToken triggers full sync retry" do
      @connection.update!(sync_token: "stale_token")

      gone = PullChanges::ApiError.new("Google Calendar error: Sync token is no longer valid (410)")
      full = {
        "items" => [
          timed_event(
            id: "evt_full",
            etag: "\"f1\"",
            summary: "After 410",
            start_at: "2026-11-28T13:00:00-08:00",
            end_at: "2026-11-28T13:30:00-08:00"
          )
        ],
        "nextSyncToken" => "fresh_token"
      }

      captured = { calls: [] }
      result = nil
      with_fake_events_list([ gone, full ], captured) do
        result = PullChanges.call(user: @user)
      end

      assert_equal 1, result[:created]
      assert_equal 2, captured[:calls].size
      assert_equal "stale_token", captured[:calls][0][:sync_token]
      assert_nil captured[:calls][1][:sync_token]
      assert_equal "fresh_token", @connection.reload.sync_token
    end

    private

    def timed_event(id:, etag:, summary:, start_at:, end_at:, color_id: nil)
      event = {
        "id" => id,
        "etag" => etag,
        "status" => "confirmed",
        "summary" => summary,
        "start" => { "dateTime" => start_at },
        "end" => { "dateTime" => end_at }
      }
      event["colorId"] = color_id if color_id
      event
    end

    def with_fake_events_list(pages, captured = {}, calendar_list: { "backgroundColor" => "#16a765" })
      pages = pages.is_a?(Array) ? pages : [ pages ]
      index = 0
      captured[:calls] ||= []

      PullChanges.class_eval do
        alias_method :__original_request_events_page, :request_events_page
        alias_method :__original_fetch_calendar_list_entry, :fetch_calendar_list_entry
        define_method(:request_events_page) do |calendar_id:, access_token:, sync_token:, page_token:|
          captured[:calendar_id] = calendar_id
          captured[:access_token] = access_token
          captured[:calls] << { sync_token: sync_token, page_token: page_token }

          page = pages[index]
          index += 1
          raise page if page.is_a?(Exception)
          raise "unexpected events.list call ##{index}" if page.nil?

          page
        end
        define_method(:fetch_calendar_list_entry) do |calendar_id:, access_token:|
          captured[:calendar_list_id] = calendar_id
          calendar_list
        end
      end

      yield
    ensure
      PullChanges.class_eval do
        if method_defined?(:__original_request_events_page) ||
           private_method_defined?(:__original_request_events_page)
          alias_method :request_events_page, :__original_request_events_page
          remove_method :__original_request_events_page
        end
        if method_defined?(:__original_fetch_calendar_list_entry) ||
           private_method_defined?(:__original_fetch_calendar_list_entry)
          alias_method :fetch_calendar_list_entry, :__original_fetch_calendar_list_entry
          remove_method :__original_fetch_calendar_list_entry
        end
      end
    end
  end
end
