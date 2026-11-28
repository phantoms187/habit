module GoogleCalendar
  # Maps habit ScheduleItem ↔ Google Calendar event resource (sketch).
  #
  # Habit stores wall-clock HH:MM on Day#date; Google wants RFC3339 dateTimes.
  # Default TZ: ENV["HABIT_DEFAULT_TIME_ZONE"] or "America/Los_Angeles".
  class EventMapper
    class NotImplemented < StandardError; end

    class << self
      def default_time_zone
        ENV.fetch("HABIT_DEFAULT_TIME_ZONE", "America/Los_Angeles")
      end

      # ScheduleItem → Google events.insert / events.patch body.
      def to_google_event(schedule_item)
        raise NotImplemented, "Habit → Google event mapping not implemented yet"
      end

      # Google event resource → attributes for ScheduleItem#update! / create!.
      def to_habit_attributes(google_event)
        raise NotImplemented, "Google → habit attribute mapping not implemented yet"
      end

      def habit_item_id_from_event(google_event)
        google_event.dig("extendedProperties", "private", "habit_schedule_item_id")
      end
    end
  end
end
