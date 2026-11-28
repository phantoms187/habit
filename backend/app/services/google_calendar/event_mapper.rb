module GoogleCalendar
  # Maps habit ScheduleItem ↔ Google Calendar event resource.
  #
  # Habit stores wall-clock HH:MM on Day#date; Google wants RFC3339 dateTimes.
  # Default TZ: ENV["HABIT_DEFAULT_TIME_ZONE"] or "America/Los_Angeles".
  class EventMapper
    class Error < StandardError; end
    class NotImplemented < Error; end
    class UnmappableEvent < Error; end

    DEFAULT_DURATION_MINUTES = 30
    TIME_FORMAT = "%H:%M"

    class << self
      def default_time_zone
        ENV.fetch("HABIT_DEFAULT_TIME_ZONE", "America/Los_Angeles")
      end

      def time_zone
        ActiveSupport::TimeZone[default_time_zone] || ActiveSupport::TimeZone["America/Los_Angeles"]
      end

      # ScheduleItem → Google events.insert / events.patch body.
      def to_google_event(schedule_item)
        raise NotImplemented, "Habit → Google event mapping not implemented yet"
      end

      # Google event resource → attributes for ScheduleItem create/update.
      #
      # Returns a Hash with:
      #   :date (Date), :title, :starts_at, :ends_at (HH:MM or nil),
      #   :category (optional), :google_event_id, :google_etag
      #
      # Skips all-day events (v1 timed only) — raises UnmappableEvent.
      def to_habit_attributes(google_event)
        raise UnmappableEvent, "Google event is blank" if google_event.blank?

        status = google_event["status"].to_s
        raise UnmappableEvent, "cancelled event" if status == "cancelled"

        start_raw = google_event["start"] || {}
        end_raw = google_event["end"] || {}
        if start_raw["date"].present? && start_raw["dateTime"].blank?
          raise UnmappableEvent, "all-day events are not synced in v1"
        end

        start_time = parse_google_time(start_raw["dateTime"])
        raise UnmappableEvent, "missing start.dateTime" if start_time.nil?

        end_time = parse_google_time(end_raw["dateTime"])
        end_time ||= start_time + DEFAULT_DURATION_MINUTES.minutes

        starts_at = format_hhmm(start_time)
        ends_at = format_hhmm(end_time)
        ends_at = nil if ends_at == starts_at

        title = google_event["summary"].presence || "(No title)"
        category = google_event.dig("extendedProperties", "private", "habit_category").presence

        attrs = {
          date: start_time.to_date,
          title: title,
          starts_at: starts_at,
          ends_at: ends_at,
          google_event_id: google_event["id"],
          google_etag: google_event["etag"]
        }
        attrs[:category] = category if category
        attrs
      end

      def habit_item_id_from_event(google_event)
        google_event.dig("extendedProperties", "private", "habit_schedule_item_id")
      end

      private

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
