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

ActiveRecord::Schema[8.1].define(version: 2026_11_27_210000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "days", force: :cascade do |t|
    t.date "date", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "wake_at"
    t.string "bed_at"
    t.bigint "user_id"
    t.index ["user_id", "date"], name: "index_days_on_user_id_and_date", unique: true
    t.index ["user_id"], name: "index_days_on_user_id"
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

  create_table "notes", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "title"
    t.text "body", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["day_id"], name: "index_notes_on_day_id"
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
    t.index ["day_id"], name: "index_schedule_items_on_day_id"
  end

  create_table "todos", force: :cascade do |t|
    t.bigint "day_id", null: false
    t.string "title", null: false
    t.boolean "completed", default: false, null: false
    t.integer "position", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["day_id"], name: "index_todos_on_day_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "clerk_user_id", null: false
    t.string "email"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["clerk_user_id"], name: "index_users_on_clerk_user_id", unique: true
  end

  add_foreign_key "days", "users"
  add_foreign_key "focus_items", "days"
  add_foreign_key "notes", "days"
  add_foreign_key "schedule_items", "days"
  add_foreign_key "todos", "days"
end
