# Enqueues outbound habit → Google sync for one schedule item mutation (sketch).
class GoogleCalendarPushJob < ApplicationJob
  queue_as :default

  # action: "create" | "update" | "destroy"
  def perform(user_id, schedule_item_id, action)
    user = User.find_by(id: user_id)
    return unless user

    item =
      if action.to_s == "destroy"
        # Record may already be gone; production may pass a frozen payload instead.
        ScheduleItem.find_by(id: schedule_item_id)
      else
        ScheduleItem.joins(:day).find_by(id: schedule_item_id, days: { user_id: user.id })
      end

    return if item.nil? && action.to_s != "destroy"

    GoogleCalendar::PushHabitEvent.call(
      user: user,
      schedule_item: item,
      action: action
    )
  end
end
