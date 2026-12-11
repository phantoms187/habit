class CreateDashboardCardTables < ActiveRecord::Migration[8.1]
  def change
    create_table :days_until_entries do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.date :target_date, null: false
      t.timestamps
    end
    add_index :days_until_entries, [ :user_id, :target_date ]

    create_table :dogs do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.timestamps
    end

    create_table :times_this_month_entries do |t|
      t.references :user, null: false, foreign_key: true
      t.string :title, null: false
      t.integer :count, null: false, default: 0
      t.string :month, null: false
      t.timestamps
    end
    add_check_constraint :times_this_month_entries, "count >= 0", name: "times_this_month_entries_count_non_negative"
  end
end
