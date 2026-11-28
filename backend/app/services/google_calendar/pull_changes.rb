module GoogleCalendar
  # Pull Google Calendar changes into habit (sketch).
  #
  # v1: events.list + syncToken (polling). Watch webhooks only enqueue this.
  # Conflicts: ConflictResolver → Google wins (overwrite local ScheduleItem).
  class PullChanges
    class Error < StandardError; end
    class NotImplemented < Error; end

    class << self
      def call(user:)
        new(user: user).call
      end
    end

    def initialize(user:)
      @user = user
    end

    def call
      connection = @user.google_calendar_connection
      return :skipped_no_connection unless connection

      # Production outline:
      # 1. OauthClient.refresh_access_token! as needed
      # 2. events.list (syncToken or timeMin window)
      # 3. For each event: match google_event_id / extendedProperties
      # 4. ConflictResolver.decide → apply EventMapper.to_habit_attributes
      # 5. Set suppress_google_push while saving; update sync_token / last_pulled_at
      raise NotImplemented, "Google Calendar pull not implemented yet"
    end
  end
end
