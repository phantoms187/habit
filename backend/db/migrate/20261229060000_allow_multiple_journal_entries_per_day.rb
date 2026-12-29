class AllowMultipleJournalEntriesPerDay < ActiveRecord::Migration[8.1]
  def change
    remove_index :journal_entries, [ :user_id, :date ], unique: true
    add_index :journal_entries, [ :user_id, :date ]
  end
end
