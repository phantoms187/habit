require "test_helper"

module GoogleCalendar
  class EventMapperTest < ActiveSupport::TestCase
    setup do
      @prev_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
      ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
      Colors.clear_cache!
    end

    teardown do
      ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
      Colors.clear_cache!
    end

    test "to_habit_attributes maps timed Google event into schedule fields" do
      event = {
        "id" => "gcal_abc",
        "etag" => "\"etag1\"",
        "status" => "confirmed",
        "summary" => "Team standup",
        "colorId" => "9",
        "start" => { "dateTime" => "2026-11-28T09:30:00-08:00" },
        "end" => { "dateTime" => "2026-11-28T10:00:00-08:00" },
        "extendedProperties" => {
          "private" => {
            "habit_category" => "work",
            "habit_schedule_item_id" => "42"
          }
        }
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal Date.new(2026, 11, 28), attrs[:date]
      assert_equal "Team standup", attrs[:title]
      assert_equal "09:30", attrs[:starts_at]
      assert_equal "10:00", attrs[:ends_at]
      assert_equal "work", attrs[:category]
      assert_equal "#5484ED", attrs[:category_color]
      assert_equal "gcal_abc", attrs[:google_event_id]
      assert_equal "\"etag1\"", attrs[:google_etag]
      assert_equal "42", EventMapper.habit_item_id_from_event(event)
    end

    test "to_habit_attributes falls back to calendar background when no colorId" do
      event = {
        "id" => "no_color",
        "status" => "confirmed",
        "summary" => "Using calendar color",
        "start" => { "dateTime" => "2026-11-28T11:00:00-08:00" },
        "end" => { "dateTime" => "2026-11-28T11:30:00-08:00" }
      }

      attrs = EventMapper.to_habit_attributes(event, calendar_background: "#16A765")
      assert_equal "#16A765", attrs[:category_color]
    end

    test "to_habit_attributes maps all-day events to full day on start date" do
      event = {
        "id" => "all_day",
        "etag" => "\"ad1\"",
        "status" => "confirmed",
        "summary" => "Holiday",
        "start" => { "date" => "2026-11-28" },
        "end" => { "date" => "2026-11-29" }
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal Date.new(2026, 11, 28), attrs[:date]
      assert_equal "Holiday", attrs[:title]
      assert_equal "00:01", attrs[:starts_at]
      assert_equal "23:58", attrs[:ends_at]
      assert_equal "all_day", attrs[:google_event_id]
      assert_equal "\"ad1\"", attrs[:google_etag]
    end

    test "to_habit_attributes clamps overnight timed events to 23:59 on the start day" do
      event = {
        "id" => "overnight_cab",
        "status" => "tentative",
        "summary" => "Book cab 313 615am",
        "start" => { "dateTime" => "2016-03-15T23:30:00-07:00" },
        "end" => { "dateTime" => "2016-03-16T00:30:00-07:00" }
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal Date.new(2016, 3, 15), attrs[:date]
      assert_equal "23:30", attrs[:starts_at]
      assert_equal "23:59", attrs[:ends_at]

      user = User.create!(clerk_user_id: "user_mapper_overnight_#{SecureRandom.hex(4)}")
      day = user.days.create!(date: attrs[:date])
      item = day.schedule_items.new(
        title: attrs[:title],
        starts_at: attrs[:starts_at],
        ends_at: attrs[:ends_at],
        google_event_id: attrs[:google_event_id]
      )
      assert item.valid?, item.errors.full_messages.to_sentence
      assert item.save
    end

    test "to_habit_attributes clamps multi-day timed events to 23:59 on the start day" do
      event = {
        "id" => "multiday_hotel",
        "status" => "confirmed",
        "summary" => "Hotel Ruby",
        "start" => { "dateTime" => "2026-02-15T16:00:00-08:00" },
        "end" => { "dateTime" => "2026-02-17T11:00:00-08:00" }
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal Date.new(2026, 2, 15), attrs[:date]
      assert_equal "16:00", attrs[:starts_at]
      assert_equal "23:59", attrs[:ends_at]
    end

    test "to_habit_attributes leaves same-day timed events unchanged" do
      event = {
        "id" => "same_day",
        "status" => "confirmed",
        "summary" => "Team standup",
        "start" => { "dateTime" => "2026-11-28T09:30:00-08:00" },
        "end" => { "dateTime" => "2026-11-28T10:00:00-08:00" }
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal Date.new(2026, 11, 28), attrs[:date]
      assert_equal "09:30", attrs[:starts_at]
      assert_equal "10:00", attrs[:ends_at]
    end

    test "to_habit_attributes defaults missing end to 30 minutes" do
      event = {
        "id" => "no_end",
        "status" => "confirmed",
        "summary" => "Quick",
        "start" => { "dateTime" => "2026-11-28T14:00:00-08:00" },
        "end" => {}
      }

      attrs = EventMapper.to_habit_attributes(event)

      assert_equal "14:00", attrs[:starts_at]
      assert_equal "14:30", attrs[:ends_at]
    end

    test "to_google_event maps schedule item and nearest colorId" do
      user = User.create!(clerk_user_id: "user_mapper_#{SecureRandom.hex(4)}")
      day = user.days.create!(date: Date.new(2026, 11, 28))
      item = day.schedule_items.create!(
        title: "Paint",
        starts_at: "15:00",
        ends_at: "16:00",
        category: "studio",
        category_color: "#FF887C"
      )

      body = EventMapper.to_google_event(item)

      assert_equal "Paint", body["summary"]
      assert_equal "4", body["colorId"]
      assert_equal item.id.to_s, body.dig("extendedProperties", "private", "habit_schedule_item_id")
      assert_equal "studio", body.dig("extendedProperties", "private", "habit_category")
      assert_includes body["start"]["dateTime"], "2026-11-28T15:00:00"
      assert_equal "America/Los_Angeles", body["start"]["timeZone"]
    end

    test "to_google_event nearest-matches non-classic hex" do
      user = User.create!(clerk_user_id: "user_mapper2_#{SecureRandom.hex(4)}")
      day = user.days.create!(date: Date.new(2026, 11, 28))
      item = day.schedule_items.create!(
        title: "Gray custom",
        starts_at: "10:00",
        ends_at: "10:30",
        category: "misc",
        category_color: "#D6D6D6"
      )

      body = EventMapper.to_google_event(item)
      assert_equal "8", body["colorId"]
    end

    test "to_google_event omits colorId when no category_color" do
      user = User.create!(clerk_user_id: "user_mapper3_#{SecureRandom.hex(4)}")
      day = user.days.create!(date: Date.new(2026, 11, 28))
      item = day.schedule_items.create!(
        title: "No color",
        starts_at: "09:00",
        ends_at: "09:30",
        category: "work"
      )

      body = EventMapper.to_google_event(item)
      refute body.key?("colorId")
    end
  end
end
