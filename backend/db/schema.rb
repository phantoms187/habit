# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_29_070000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "days", force: :cascade do |t|
    t.date "date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "user_id"
    t.index ["user_id", "date"], name: "index_days_on_user_id_and_date", unique: true
    t.index ["user_id"], name: "index_days_on_user_id"
  end

  create_table "days_until_entries", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.date "target_date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "target_date"], name: "index_days_until_entries_on_user_id_and_target_date"
    t.index ["user_id"], name: "index_days_until_entries_on_user_id"
  end

  create_table "dogs", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_dogs_on_user_id"
  end

  create_table "focus_items", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "kind", null: false
    t.string "title", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["day_id"], name: "index_focus_items_on_day_id"
  end

  create_table "google_calendar_connections", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.text "refresh_token"
    t.text "access_token"
    t.datetime "access_token_expires_at"
    t.string "calendar_id", default: "primary", null: false
    t.string "sync_token"
    t.string "channel_id"
    t.string "resource_id"
    t.datetime "channel_expires_at"
    t.datetime "last_pulled_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "calendar_background_color"
    t.index ["user_id"], name: "index_google_calendar_connections_on_user_id", unique: true
  end

  create_table "journal_entries", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "date", null: false
    t.string "title", default: "", null: false
    t.text "body", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "date"], name: "index_journal_entries_on_user_id_and_date"
    t.index ["user_id"], name: "index_journal_entries_on_user_id"
  end

  create_table "journal_month_notes", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "month_start", null: false
    t.string "title"
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "month_start"], name: "index_journal_month_notes_on_user_id_and_month_start"
  end

  create_table "journal_notes", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "week_start", null: false
    t.string "title"
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "week_start"], name: "index_journal_notes_on_user_id_and_week_start"
  end

  create_table "notes", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "title"
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["day_id"], name: "index_notes_on_day_id"
  end

  create_table "recordings", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "recorded_on", null: false
    t.string "name", null: false
    t.string "mime_type", default: "audio/webm", null: false
    t.binary "audio", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "recorded_on"], name: "index_recordings_on_user_id_and_recorded_on"
    t.index ["user_id"], name: "index_recordings_on_user_id"
  end

  create_table "reusable_events", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.string "category"
    t.string "category_color"
    t.boolean "daily_task", default: true, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_reusable_events_on_user_id"
  end

  create_table "schedule_items", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "title", null: false
    t.string "starts_at", null: false
    t.string "ends_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "category"
    t.string "category_color"
    t.string "google_event_id"
    t.string "google_etag"
    t.datetime "google_synced_at"
    t.string "sync_origin"
    t.boolean "daily_task", default: false, null: false
    t.index ["day_id"], name: "index_schedule_items_on_day_id"
    t.index ["google_event_id"], name: "index_schedule_items_on_google_event_id_unique", unique: true, where: "(google_event_id IS NOT NULL)"
  end

  create_table "times_this_month_entries", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title", null: false
    t.integer "count", default: 0, null: false
    t.string "month", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_times_this_month_entries_on_user_id"
    t.check_constraint "count >= 0", name: "times_this_month_entries_count_non_negative"
  end

  create_table "todos", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "title", null: false
    t.boolean "completed", default: false, null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "category"
    t.string "category_color"
    t.index ["day_id"], name: "index_todos_on_day_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "clerk_user_id", null: false
    t.string "email"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.datetime "calendar_import_prompted_at"
    t.boolean "calendar_sync_wanted", default: false, null: false
    t.index ["clerk_user_id"], name: "index_users_on_clerk_user_id", unique: true
  end

  create_table "week_review_items", force: :cascade do |t|
    t.bigint "week_id", null: false
    t.string "kind", null: false
    t.string "title", null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["week_id"], name: "index_week_review_items_on_week_id"
  end

  create_table "weeks", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.date "week_start", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id", "week_start"], name: "index_weeks_on_user_id_and_week_start", unique: true
  end

  add_foreign_key "days", "users"
  add_foreign_key "days_until_entries", "users"
  add_foreign_key "dogs", "users"
  add_foreign_key "focus_items", "days"
  add_foreign_key "google_calendar_connections", "users"
  add_foreign_key "journal_entries", "users"
  add_foreign_key "journal_month_notes", "users"
  add_foreign_key "journal_notes", "users"
  add_foreign_key "notes", "days"
  add_foreign_key "recordings", "users"
  add_foreign_key "reusable_events", "users"
  add_foreign_key "schedule_items", "days"
  add_foreign_key "times_this_month_entries", "users"
  add_foreign_key "todos", "days"
  add_foreign_key "week_review_items", "weeks"
  add_foreign_key "weeks", "users"
end
