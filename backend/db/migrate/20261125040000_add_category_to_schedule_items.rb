class AddCategoryToScheduleItems < ActiveRecord::Migration[8.1]
  def change
    add_column :schedule_items, :category, :string
  end
end
