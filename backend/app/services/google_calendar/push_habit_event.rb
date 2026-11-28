module GoogleCalendar
  # Push a habit ScheduleItem create/update/destroy to Google Calendar (sketch).
  #
  # Called from GoogleCalendarPushJob after ScheduleItemsController mutations.
  # Skips when the user has no auto-connected Calendar (email users) or
  # suppress_google_push is set (pull echo guard). No Connect button path.
  class PushHabitEvent
    class Error < StandardError; end
    class NotImplemented < Error; end

    class << self
      def call(user:, schedule_item:, action:)
        new(user: user, schedule_item: schedule_item, action: action).call
      end
    end

    def initialize(user:, schedule_item:, action:)
      @user = user
      @schedule_item = schedule_item
      @action = action.to_sym
    end

    def call
      connection = @user.google_calendar_connection
      return :skipped_no_connection unless connection
      return :skipped_suppressed if @schedule_item.try(:suppress_google_push)

      case @action
      when :create, :update, :destroy
        raise NotImplemented, "Google Calendar push (#{@action}) not implemented yet"
      else
        raise ArgumentError, "Unknown push action: #{@action.inspect}"
      end
    end
  end
end
