require "test_helper"

module GoogleCalendar
  class PushHabitEventTest < ActiveSupport::TestCase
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

      @user = User.create!(clerk_user_id: "user_push_#{SecureRandom.hex(4)}")
      @connection = GoogleCalendarConnection.create!(
        user: @user,
        refresh_token: "1//refresh",
        access_token: "ya29.valid",
        access_token_expires_at: 1.hour.from_now,
        calendar_id: "primary"
      )
      @day = @user.days.create!(date: Date.new(2026, 11, 28), wake_at: "07:00", bed_at: "22:00")
    end

    teardown do
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
      ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
      Colors.clear_cache!
    end

    test "returns skipped when no connection" do
      other = User.create!(clerk_user_id: "user_push_none_#{SecureRandom.hex(4)}")
      day = other.days.create!(date: Date.current, wake_at: "07:00", bed_at: "22:00")
      item = day.schedule_items.create!(title: "X", starts_at: "08:00", ends_at: "08:30")
      assert_equal :skipped_no_connection, PushHabitEvent.call(user: other, schedule_item: item, action: :create)
    end

    test "create posts event with nearest colorId and stores google_event_id" do
      item = @day.schedule_items.create!(
        title: "Push me",
        starts_at: "14:00",
        ends_at: "15:00",
        category: "art",
        category_color: "#FFB878"
      )

      captured = {}
      result = nil
      with_fake_push({ "id" => "evt_new", "etag" => "\"n1\"" }, captured) do
        result = PushHabitEvent.call(user: @user, schedule_item: item, action: :create)
      end

      assert_equal :created, result[:status]
      assert_equal "6", result[:color_id]
      assert_equal "evt_new", item.reload.google_event_id
      assert_equal "\"n1\"", item.google_etag
      assert_equal "habit", item.sync_origin
      assert_equal "6", captured[:body]["colorId"]
      assert_equal "Push me", captured[:body]["summary"]
    end

    test "update patches existing google event including colorId" do
      item = @day.schedule_items.create!(
        title: "Update me",
        starts_at: "11:00",
        ends_at: "11:30",
        category: "misc",
        category_color: "#DC2127",
        google_event_id: "evt_existing",
        google_etag: "\"old\"",
        sync_origin: "habit"
      )

      captured = {}
      result = nil
      with_fake_push({ "id" => "evt_existing", "etag" => "\"new\"" }, captured) do
        result = PushHabitEvent.call(user: @user, schedule_item: item, action: :update)
      end

      assert_equal :updated, result[:status]
      assert_equal "11", result[:color_id]
      assert_equal "\"new\"", item.reload.google_etag
      assert_includes captured[:path], "evt_existing"
      assert_equal "11", captured[:body]["colorId"]
    end

    private

    def with_fake_push(response_body, captured = {})
      PushHabitEvent.class_eval do
        alias_method :__original_request_json, :request_json!
        define_method(:request_json!) do |method:, path:, access_token:, body:, allow_404: false|
          captured[:method] = method
          captured[:path] = path
          captured[:access_token] = access_token
          captured[:body] = body
          captured[:allow_404] = allow_404
          response_body
        end
      end

      yield
    ensure
      PushHabitEvent.class_eval do
        if method_defined?(:__original_request_json) ||
           private_method_defined?(:__original_request_json)
          alias_method :request_json!, :__original_request_json
          remove_method :__original_request_json
        end
      end
    end
  end
end
