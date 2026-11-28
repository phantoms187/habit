# Inbound Google → habit sync for one user.
# Used by polling schedules, rake google_calendar:pull, and Calendar push hooks.
# Prefer perform_now locally (Active Job :async is not durable across rake exit).
class GoogleCalendarPollJob < ApplicationJob
  queue_as :default

  def perform(user_id)
    user = User.find_by(id: user_id)
    return unless user

    GoogleCalendar::PullChanges.call(user: user)
  end
end
