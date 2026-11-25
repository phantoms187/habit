class AddCategoryColorToScheduleItems < ActiveRecord::Migration[8.0]
  def change
    add_column :schedule_items, :category_color, :string
  end
end
