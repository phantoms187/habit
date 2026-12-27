class AddDailyTaskToScheduleItems < ActiveRecord::Migration[8.1]
  def change
    add_column :schedule_items, :daily_task, :boolean, default: false, null: false
  end
end
