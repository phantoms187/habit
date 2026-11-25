class AddBoundsToDays < ActiveRecord::Migration[8.1]
  def change
    change_table :days, bulk: true do |t|
      t.string :wake_at, null: false, default: "07:11"
      t.string :bed_at, null: false, default: "00:11"
    end
  end
end
