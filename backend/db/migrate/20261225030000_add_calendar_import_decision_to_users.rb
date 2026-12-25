class AddCalendarImportDecisionToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :calendar_import_prompted_at, :datetime
    add_column :users, :calendar_sync_wanted, :boolean, default: false, null: false
  end
end
