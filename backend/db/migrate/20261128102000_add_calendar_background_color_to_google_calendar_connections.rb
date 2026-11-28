class AddCalendarBackgroundColorToGoogleCalendarConnections < ActiveRecord::Migration[8.1]
  def change
    add_column :google_calendar_connections, :calendar_background_color, :string
  end
end
