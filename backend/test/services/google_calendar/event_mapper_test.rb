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

    test "to_habit_attributes keeps overnight timed event clock times on the start day" do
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
      assert_equal "00:30", attrs[:ends_at]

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

    test "to_habit_attributes keeps multi-day timed event end clock time on the start day" do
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
      assert_equal "11:00", attrs[:ends_at]
    end

    test "to_habit_attributes keeps real times for the overnight calendar events" do
      user = User.create!(clerk_user_id: "user_mapper_overnight_scan_#{SecureRandom.hex(4)}")
      overnight_events.each_with_index do |row, index|
        event = google_timed_event(row, index)
        attrs = EventMapper.to_habit_attributes(event)

        assert_equal row[:date], attrs[:date], row[:title]
        assert_equal row[:starts_at], attrs[:starts_at], row[:title]
        assert_equal row[:ends_at], attrs[:ends_at], row[:title]

        day = user.days.find_or_create_by!(date: attrs[:date])
        item = day.schedule_items.new(
          title: attrs[:title],
          starts_at: attrs[:starts_at],
          ends_at: attrs[:ends_at],
          google_event_id: attrs[:google_event_id]
        )
        assert item.valid?, "#{row[:title]}: #{item.errors.full_messages.to_sentence}"
        assert item.save, row[:title]
      end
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

    test "to_google_event puts overnight end times on the next day" do
      user = User.create!(clerk_user_id: "user_mapper_overnight_push_#{SecureRandom.hex(4)}")
      day = user.days.create!(date: Date.new(2016, 3, 15))
      item = day.schedule_items.create!(
        title: "Book cab 313 615am",
        starts_at: "23:30",
        ends_at: "00:30"
      )

      body = EventMapper.to_google_event(item)

      assert_includes body["start"]["dateTime"], "2016-03-15T23:30:00"
      assert_includes body["end"]["dateTime"], "2016-03-16T00:30:00"
    end

    private

    def overnight_events
      [
        { date: Date.new(2016, 3, 15), starts_at: "23:30", ends_at: "00:30", end_date: Date.new(2016, 3, 16), title: "Book cab 313 615am" },
        { date: Date.new(2018, 10, 29), starts_at: "22:00", ends_at: "00:22", end_date: Date.new(2018, 10, 30), title: "Flight to Portland (NK 546)" },
        { date: Date.new(2022, 2, 19), starts_at: "23:59", ends_at: "03:55", end_date: Date.new(2022, 2, 20), title: "Flight UA1490 PDX to ORD" },
        { date: Date.new(2023, 1, 17), starts_at: "10:00", ends_at: "08:00", end_date: Date.new(2023, 1, 18), title: "Alafia Camping" },
        { date: Date.new(2023, 2, 17), starts_at: "10:10", ends_at: "02:35", end_date: Date.new(2023, 2, 19), title: "Beck" },
        { date: Date.new(2023, 4, 20), starts_at: "12:00", ends_at: "08:00", end_date: Date.new(2023, 4, 21), title: "Mystic Hot Spring" },
        { date: Date.new(2023, 5, 16), starts_at: "17:00", ends_at: "00:00", end_date: Date.new(2023, 5, 17), title: "Hostel" },
        { date: Date.new(2023, 12, 7), starts_at: "23:59", ends_at: "03:53", end_date: Date.new(2023, 12, 8), title: "Flight to Chicago (UA 1490)" },
        { date: Date.new(2024, 1, 22), starts_at: "23:59", ends_at: "03:42", end_date: Date.new(2024, 1, 23), title: "Flight to Dallas (AA 2891)" },
        { date: Date.new(2024, 3, 16), starts_at: "20:00", ends_at: "00:00", end_date: Date.new(2024, 3, 17), title: "Umphree's Mcgee" },
        { date: Date.new(2025, 2, 22), starts_at: "19:00", ends_at: "00:00", end_date: Date.new(2025, 2, 23), title: "Camp Friction Fundraising Play Party" },
        { date: Date.new(2025, 12, 3), starts_at: "23:59", ends_at: "03:52", end_date: Date.new(2025, 12, 4), title: "Flight to Chicago (UA 1490)" },
        { date: Date.new(2026, 2, 15), starts_at: "16:45", ends_at: "00:17", end_date: Date.new(2026, 2, 16), title: "Train to Spokane WA" },
        { date: Date.new(2026, 2, 15), starts_at: "16:00", ends_at: "11:00", end_date: Date.new(2026, 2, 17), title: "Hotel Ruby" },
        { date: Date.new(2026, 6, 13), starts_at: "23:59", ends_at: "04:05", end_date: Date.new(2026, 6, 14), title: "Flight to Houston (UA 780)" },
        { date: Date.new(2026, 9, 20), starts_at: "23:00", ends_at: "00:00", end_date: Date.new(2026, 9, 21), title: "The Den" }
      ]
    end

    def google_timed_event(row, index)
      tz = EventMapper.time_zone
      {
        "id" => "overnight_#{index}",
        "status" => "confirmed",
        "summary" => row[:title],
        "start" => { "dateTime" => tz.parse("#{row[:date]} #{row[:starts_at]}").iso8601 },
        "end" => { "dateTime" => tz.parse("#{row[:end_date]} #{row[:ends_at]}").iso8601 }
      }
    end
  end
end
