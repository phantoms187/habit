# Enqueues inbound Google → habit sync for one user (sketch).
# Used by polling schedules, "Sync now", and Calendar push-notification hooks.
class GoogleCalendarPollJob < ApplicationJob
  queue_as :default

  def perform(user_id)
    user = User.find_by(id: user_id)
    return unless user

    GoogleCalendar::PullChanges.call(user: user)
  end
end
