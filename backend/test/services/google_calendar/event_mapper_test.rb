require "test_helper"

module GoogleCalendar
  class EventMapperTest < ActiveSupport::TestCase
    setup do
      @prev_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
      ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
    end

    teardown do
      ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
    end

    test "to_habit_attributes maps timed Google event into schedule fields" do
      event = {
        "id" => "gcal_abc",
        "etag" => "\"etag1\"",
        "status" => "confirmed",
        "summary" => "Team standup",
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
      assert_equal "gcal_abc", attrs[:google_event_id]
      assert_equal "\"etag1\"", attrs[:google_etag]
      assert_equal "42", EventMapper.habit_item_id_from_event(event)
    end

    test "to_habit_attributes rejects all-day events" do
      event = {
        "id" => "all_day",
        "status" => "confirmed",
        "summary" => "Holiday",
        "start" => { "date" => "2026-11-28" },
        "end" => { "date" => "2026-11-29" }
      }

      assert_raises(EventMapper::UnmappableEvent) do
        EventMapper.to_habit_attributes(event)
      end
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

    test "to_google_event remains not implemented" do
      assert_raises(EventMapper::NotImplemented) do
        EventMapper.to_google_event(nil)
      end
    end
  end
end
