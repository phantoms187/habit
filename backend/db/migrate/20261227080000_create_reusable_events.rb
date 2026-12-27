class CreateReusableEvents < ActiveRecord::Migration[8.1]
  def change
    create_table :reusable_events do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.string :category
      t.string :category_color
      t.boolean :daily_task, default: false, null: false
      t.timestamps
    end
  end
end
