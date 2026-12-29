class CreateWeeksAndWeekReviewItems < ActiveRecord::Migration[8.1]
  def change
    create_table :weeks do |t|
      t.references :user, null: false, foreign_key: true, index: false
      t.date :week_start, null: false

      t.timestamps
    end

    add_index :weeks, %i[user_id week_start], unique: true

    create_table :week_review_items do |t|
      t.references :week, null: false, foreign_key: true
      t.string :kind, null: false
      t.string :title, null: false
      t.integer :position, null: false

      t.timestamps
    end
  end
end
