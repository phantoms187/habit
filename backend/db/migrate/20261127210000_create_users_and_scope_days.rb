class CreateUsersAndScopeDays < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :clerk_user_id, null: false
      t.string :email
      t.timestamps
    end
    add_index :users, :clerk_user_id, unique: true

    add_reference :days, :user, foreign_key: true, null: true

    remove_index :days, :date
    add_index :days, [ :user_id, :date ], unique: true, name: "index_days_on_user_id_and_date"
  end
end
