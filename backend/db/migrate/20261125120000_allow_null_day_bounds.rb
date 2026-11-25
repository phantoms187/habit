class AllowNullDayBounds < ActiveRecord::Migration[8.1]
  def change
    change_column_default :days, :wake_at, from: "07:11", to: nil
    change_column_default :days, :bed_at, from: "00:11", to: nil
    change_column_null :days, :wake_at, true
    change_column_null :days, :bed_at, true
  end
end
