require "test_helper"

class Api::V1::JournalMonthNotesControllerTest < ActionDispatch::IntegrationTest
  test "creates, lists, and deletes monthly journal notes for a month" do
    stub_clerk_auth! do
      post "/api/v1/notes",
           params: { date: "2026-12-01", note: { title: "Schedule", body: "Plan dinner" } },
           headers: auth_header,
           as: :json
      assert_response :created

      post "/api/v1/journal_notes",
           params: { journal_note: { week_start: "2026-12-01", body: "Weekly only" } },
           headers: auth_header,
           as: :json
      assert_response :created

      post "/api/v1/journal_month_notes",
           params: { journal_month_note: { month_start: "2026-12-15", title: "Focus", body: "Write daily" } },
           headers: auth_header,
           as: :json
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "2026-12-01", created["month_start"]

      get "/api/v1/journal_month_notes?month_start=2026-12-01", headers: auth_header
      assert_response :success
      assert_equal [ "Write daily" ], JSON.parse(response.body).map { |row| row["body"] }

      get "/api/v1/journal_month_notes?month_start=2027-01-01", headers: auth_header
      assert_empty JSON.parse(response.body)

      delete "/api/v1/journal_month_notes/#{created['id']}", headers: auth_header
      assert_response :no_content
      assert_equal 0, JournalMonthNote.count
      assert_equal [ "Plan dinner" ], Note.pluck(:body)
      assert_equal [ "Weekly only" ], JournalNote.pluck(:body)
    end
  end

  test "scopes monthly journal notes to the current user" do
    stub_clerk_auth! do
      other = User.create!(clerk_user_id: "user_other_journal_month_note")
      note = other.journal_month_notes.create!(month_start: Date.new(2026, 12, 1), body: "Secret")

      get "/api/v1/journal_month_notes?month_start=2026-12-01", headers: auth_header
      assert_empty JSON.parse(response.body)

      delete "/api/v1/journal_month_notes/#{note.id}", headers: auth_header
      assert_response :not_found
      assert JournalMonthNote.exists?(note.id)
    end
  end

  test "rejects an invalid month or a blank body" do
    stub_clerk_auth! do
      get "/api/v1/journal_month_notes?month_start=soon", headers: auth_header
      assert_response :bad_request

      post "/api/v1/journal_month_notes",
           params: { journal_month_note: { month_start: "2026-12-01", body: "" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity
    end
  end
end
