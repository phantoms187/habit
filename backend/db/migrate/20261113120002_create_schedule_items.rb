class CreateScheduleItems < ActiveRecord::Migration[8.1]
  def change
    create_table :schedule_items do |t|
      t.references :day, null: false, foreign_key: true
      t.string :title, null: false
      t.string :starts_at, null: false
      t.string :ends_at

      t.timestamps
    end
  end
end
