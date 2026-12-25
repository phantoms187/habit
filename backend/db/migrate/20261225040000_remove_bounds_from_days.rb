class RemoveBoundsFromDays < ActiveRecord::Migration[8.1]
  def change
    remove_column :days, :wake_at, :string
    remove_column :days, :bed_at, :string
  end
end
