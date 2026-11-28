module GoogleCalendar
  # Conflict policy: Google always wins when both sides edited the linked event.
  #
  # See docs/design/google-calendar-sync.md.
  class ConflictResolver
    DECISION = :accept_google

    class << self
      # Returns :accept_google | :keep_habit | :noop
      #
      # Sketch always returns :accept_google when both dirty; production should
      # compare schedule_item.updated_at / content vs google etag since google_synced_at.
      def decide(schedule_item:, google_event:, habit_dirty:, google_dirty:)
        return :noop unless habit_dirty || google_dirty
        return :accept_google if google_dirty && habit_dirty
        return :accept_google if google_dirty
        return :keep_habit if habit_dirty

        :noop
      end

      def google_wins?
        true
      end
    end
  end
end
