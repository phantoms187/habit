class CreateJournalNotes < ActiveRecord::Migration[8.1]
  def change
    create_table :journal_notes do |t|
      t.references :user, null: false, foreign_key: true, index: false
      t.date :week_start, null: false
      t.string :title
      t.text :body, null: false
      t.timestamps
    end
    add_index :journal_notes, [ :user_id, :week_start ]
  end
end
