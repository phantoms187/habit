# Schema sketch for Google Calendar two-way sync.
# Safe to migrate in dev; services still raise NotImplemented until production work.
class CreateGoogleCalendarSyncSketch < ActiveRecord::Migration[8.1]
  def change
    create_table :google_calendar_connections do |t|
      t.references :user, null: false, foreign_key: true, index: { unique: true }
      t.text :refresh_token
      t.text :access_token
      t.datetime :access_token_expires_at
      t.string :calendar_id, null: false, default: "primary"
      t.string :sync_token
      t.string :channel_id
      t.string :resource_id
      t.datetime :channel_expires_at
      t.datetime :last_pulled_at
      t.timestamps
    end

    change_table :schedule_items, bulk: true do |t|
      t.string :google_event_id
      t.string :google_etag
      t.datetime :google_synced_at
      t.string :sync_origin
    end

    add_index :schedule_items, :google_event_id,
              unique: true,
              where: "google_event_id IS NOT NULL",
              name: "index_schedule_items_on_google_event_id_unique"
  end
end
