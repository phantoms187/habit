class CreateFocusItems < ActiveRecord::Migration[8.1]
  def change
    create_table :focus_items do |t|
      t.references :day, null: false, foreign_key: true
      t.string :kind, null: false
      t.string :title, null: false
      t.integer :position, null: false

      t.timestamps
    end
  end
end
