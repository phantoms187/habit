require "test_helper"

class Api::V1::JournalEntriesControllerTest < ActionDispatch::IntegrationTest
  test "shows a blank entry, upserts one entry per day, and lists a range" do
    stub_clerk_auth! do
      get "/api/v1/journal_entries/2026-12-28", headers: auth_header
      assert_response :success
      blank = JSON.parse(response.body)
      assert_nil blank["id"]
      assert_equal "2026-12-28", blank["date"]
      assert_equal "", blank["title"]
      assert_equal "", blank["body"]

      assert_difference -> { JournalEntry.count }, 1 do
        put "/api/v1/journal_entries/2026-12-28",
            params: { journal_entry: { title: "Quiet morning", body: "Tea and a walk." } },
            headers: auth_header,
            as: :json
      end
      assert_response :success
      created = JSON.parse(response.body)
      assert_equal "Quiet morning", created["title"]
      assert_equal "Tea and a walk.", created["body"]
      assert_equal @clerk_user.id, JournalEntry.find(created["id"]).user_id

      assert_no_difference -> { JournalEntry.count } do
        put "/api/v1/journal_entries/2026-12-28",
            params: { journal_entry: { title: "Slow morning", body: "Still tea." } },
            headers: auth_header,
            as: :json
      end
      assert_response :success
      assert_equal "Slow morning", JSON.parse(response.body)["title"]

      get "/api/v1/journal_entries?start=2026-12-27&end=2026-12-29", headers: auth_header
      assert_response :success
      rows = JSON.parse(response.body)
      assert_equal [ "2026-12-27", "2026-12-28", "2026-12-29" ], rows.map { |row| row["date"] }
      assert_equal [ "", "Slow morning", "" ], rows.map { |row| row["title"] }
    end
  end

  test "does not return another user's journal entries" do
    stub_clerk_auth! do
      other = User.create!(clerk_user_id: "user_other_journal")
      other.journal_entries.create!(date: Date.new(2026, 12, 28), title: "Secret", body: "Hidden")

      get "/api/v1/journal_entries/2026-12-28", headers: auth_header
      assert_response :success
      body = JSON.parse(response.body)
      assert_nil body["id"]
      assert_equal "", body["title"]

      get "/api/v1/journal_entries?start=2026-12-28&end=2026-12-28", headers: auth_header
      assert_response :success
      assert_equal [ "" ], JSON.parse(response.body).map { |row| row["title"] }
    end
  end

  test "show rejects an invalid date" do
    stub_clerk_auth! do
      get "/api/v1/journal_entries/not-a-date", headers: auth_header
    end

    assert_response :bad_request
  end
end
