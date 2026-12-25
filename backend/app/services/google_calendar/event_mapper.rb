module GoogleCalendar
  # Maps habit ScheduleItem ↔ Google Calendar event resource.
  #
  # Habit stores wall-clock HH:MM on Day#date; Google wants RFC3339 dateTimes.
  # Default TZ: ENV["HABIT_DEFAULT_TIME_ZONE"] or "America/Los_Angeles".
  #
  # Colors (classic palette from colors.get):
  #   Google → Habit: event colorId → background hex → category_color
  #                    (else CalendarList backgroundColor)
  #   Habit → Google: category_color hex → nearest event colorId
  class EventMapper
    class Error < StandardError; end
    class NotImplemented < Error; end
    class UnmappableEvent < Error; end

    DEFAULT_DURATION_MINUTES = 30
    TIME_FORMAT = "%H:%M"
    ALL_DAY_STARTS_AT = "00:01"
    ALL_DAY_ENDS_AT = "23:58"

    class << self
      def default_time_zone
        ENV.fetch("HABIT_DEFAULT_TIME_ZONE", "America/Los_Angeles")
      end

      def time_zone
        ActiveSupport::TimeZone[default_time_zone] || ActiveSupport::TimeZone["America/Los_Angeles"]
      end

      # ScheduleItem → Google events.insert / events.patch body.
      def to_google_event(schedule_item)
        raise UnmappableEvent, "schedule item is blank" if schedule_item.blank?

        day = schedule_item.day
        raise UnmappableEvent, "schedule item has no day" if day.blank?

        start_time = wall_clock_time(day.date, schedule_item.starts_at)
        raise UnmappableEvent, "invalid starts_at" if start_time.nil?

        end_time =
          if schedule_item.ends_at.present?
            wall_clock_time(day.date, schedule_item.ends_at) ||
              (start_time + DEFAULT_DURATION_MINUTES.minutes)
          else
            start_time + DEFAULT_DURATION_MINUTES.minutes
          end
        # Overnight Habit items store the next-day clock end on the start date.
        if schedule_item.ends_at.present? && schedule_item.ends_at < schedule_item.starts_at
          end_time += 1.day
        end

        tz_name = default_time_zone
        private_props = { "habit_schedule_item_id" => schedule_item.id.to_s }
        if schedule_item.category.present?
          private_props["habit_category"] = schedule_item.category
        end

        body = {
          "summary" => schedule_item.title,
          "start" => {
            "dateTime" => start_time.iso8601,
            "timeZone" => tz_name
          },
          "end" => {
            "dateTime" => end_time.iso8601,
            "timeZone" => tz_name
          },
          "extendedProperties" => { "private" => private_props }
        }

        color_id = Colors.nearest_event_color_id(schedule_item.category_color)
        body["colorId"] = color_id if color_id.present?
        body
      end

      # Google event resource → attributes for ScheduleItem create/update.
      #
      # Returns a Hash with:
      #   :date (Date), :title, :starts_at, :ends_at (HH:MM or nil),
      #   :category (optional), :category_color (optional classic hex),
      #   :google_event_id, :google_etag
      #
      # Timed events use start/end dateTime. All-day events (start.date) map to a
      # near-full calendar day on the start date: 00:01–23:58.
      #
      # calendar_background: CalendarListEntry backgroundColor (preferred over
      # calendar colorId) used when the event has no colorId.
      def to_habit_attributes(google_event, calendar_background: nil, access_token: nil)
        raise UnmappableEvent, "Google event is blank" if google_event.blank?

        status = google_event["status"].to_s
        raise UnmappableEvent, "cancelled event" if status == "cancelled"

        start_raw = google_event["start"] || {}
        end_raw = google_event["end"] || {}

        if all_day_event?(start_raw)
          return all_day_attributes(
            google_event,
            start_raw,
            calendar_background: calendar_background,
            access_token: access_token
          )
        end

        start_time = parse_google_time(start_raw["dateTime"])
        raise UnmappableEvent, "missing start.dateTime" if start_time.nil?

        end_time = parse_google_time(end_raw["dateTime"])
        end_time ||= start_time + DEFAULT_DURATION_MINUTES.minutes

        starts_at = format_hhmm(start_time)
        ends_at = format_hhmm(end_time)
        # Same-day zero duration stays open-ended. Overnight events keep the
        # later day's clock time on the start date (e.g. 23:30–00:30).
        ends_at = nil if ends_at == starts_at && end_time.to_date == start_time.to_date

        build_attrs(
          google_event,
          date: start_time.to_date,
          starts_at: starts_at,
          ends_at: ends_at,
          calendar_background: calendar_background,
          access_token: access_token
        )
      end

      def habit_item_id_from_event(google_event)
        google_event.dig("extendedProperties", "private", "habit_schedule_item_id")
      end

      private

      def all_day_event?(start_raw)
        start_raw["date"].present? && start_raw["dateTime"].blank?
      end

      # Google all-day: start.date inclusive, end.date exclusive.
      # Habit is day-scoped with HH:MM — map onto the start date as a full day.
      def all_day_attributes(google_event, start_raw, calendar_background: nil, access_token: nil)
        date = parse_google_date(start_raw["date"])
        raise UnmappableEvent, "missing or invalid start.date" if date.nil?

        build_attrs(
          google_event,
          date: date,
          starts_at: ALL_DAY_STARTS_AT,
          ends_at: ALL_DAY_ENDS_AT,
          calendar_background: calendar_background,
          access_token: access_token
        )
      end

      def build_attrs(google_event, date:, starts_at:, ends_at:, calendar_background: nil, access_token: nil)
        title = google_event["summary"].presence || "(No title)"
        category = google_event.dig("extendedProperties", "private", "habit_category").presence
        category_color = Colors.resolve_event_background(
          color_id: google_event["colorId"],
          calendar_background: calendar_background,
          access_token: access_token
        )

        attrs = {
          date: date,
          title: title,
          starts_at: starts_at,
          ends_at: ends_at,
          google_event_id: google_event["id"],
          google_etag: google_event["etag"],
          category_color: category_color
        }
        attrs[:category] = category if category
        attrs
      end

      def parse_google_date(value)
        return nil if value.blank?

        Date.iso8601(value.to_s)
      rescue ArgumentError, TypeError
        nil
      end

      def wall_clock_time(date, hhmm)
        return nil if date.blank? || hhmm.blank?
        return nil unless hhmm.to_s.match?(/\A([01]\d|2[0-3]):[0-5]\d\z/)

        hour, min = hhmm.to_s.split(":").map(&:to_i)
        time_zone.local(date.year, date.month, date.day, hour, min, 0)
      end

      def parse_google_time(value)
        return nil if value.blank?

        time_zone.parse(value.to_s) || Time.iso8601(value.to_s).in_time_zone(time_zone)
      rescue ArgumentError, TypeError
        nil
      end

      def format_hhmm(time)
        time.in_time_zone(time_zone).strftime(TIME_FORMAT)
      end
    end
  end
end
