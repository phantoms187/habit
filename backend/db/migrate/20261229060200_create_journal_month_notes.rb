class CreateJournalMonthNotes < ActiveRecord::Migration[8.1]
  def change
    create_table :journal_month_notes do |t|
      t.references :user, null: false, foreign_key: true, index: false
      t.date :month_start, null: false
      t.string :title
      t.text :body, null: false
      t.timestamps
    end
    add_index :journal_month_notes, [ :user_id, :month_start ]
  end
end
