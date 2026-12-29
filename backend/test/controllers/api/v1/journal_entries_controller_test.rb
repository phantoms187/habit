require "test_helper"

class Api::V1::JournalEntriesControllerTest < ActionDispatch::IntegrationTest
  test "creates several entries for a day and updates one by id" do
    stub_clerk_auth! do
      morning = create_entry("2026-12-28", "Morning", "Tea.")
      evening = create_entry("2026-12-28", "Evening", "Read.")
      create_entry("2026-12-30", "Outside range", "Elsewhere.")

      assert_not_equal morning["id"], evening["id"]
      assert_equal @clerk_user.id, JournalEntry.find(morning["id"]).user_id

      patch "/api/v1/journal_entries/#{evening['id']}",
            params: { journal_entry: { title: "Night", body: "Still reading.", date: "2026-12-01" } },
            headers: auth_header,
            as: :json
      assert_response :success
      updated = JSON.parse(response.body)
      assert_equal "Night", updated["title"]
      assert_equal "Still reading.", updated["body"]
      assert_equal "2026-12-28", updated["date"]
      assert_equal "Morning", JournalEntry.find(morning["id"]).title

      get "/api/v1/journal_entries?start=2026-12-27&end=2026-12-29", headers: auth_header
      assert_response :success
      assert_equal [ "Morning", "Night" ], JSON.parse(response.body).map { |row| row["title"] }
    end
  end

  test "partial updates keep untouched fields" do
    stub_clerk_auth! do
      entry = create_entry("2026-12-28", "Morning", "Tea.")

      patch "/api/v1/journal_entries/#{entry['id']}",
            params: { journal_entry: { title: "Dawn" } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal "Tea.", JSON.parse(response.body)["body"]
    end
  end

  test "does not list or update another user's journal entries" do
    stub_clerk_auth! do
      other = User.create!(clerk_user_id: "user_other_journal")
      secret = other.journal_entries.create!(date: Date.new(2026, 12, 28), title: "Secret", body: "Hidden")

      get "/api/v1/journal_entries?start=2026-12-28&end=2026-12-28", headers: auth_header
      assert_response :success
      assert_empty JSON.parse(response.body)

      patch "/api/v1/journal_entries/#{secret.id}",
            params: { journal_entry: { title: "Changed" } },
            headers: auth_header,
            as: :json
      assert_response :not_found
      assert_equal "Secret", secret.reload.title
    end
  end

  test "rejects invalid input" do
    stub_clerk_auth! do
      post "/api/v1/journal_entries",
           params: { journal_entry: { date: "not-a-date", title: "Nope" } },
           headers: auth_header,
           as: :json
      assert_response :bad_request

      post "/api/v1/journal_entries",
           params: { journal_entry: { title: "Missing date" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity

      post "/api/v1/journal_entries",
           params: { journal_entry: { date: "2026-12-28", title: "", body: "" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity

      get "/api/v1/journal_entries?start=2026-12-29&end=2026-12-28", headers: auth_header
      assert_response :bad_request
    end
  end

  private

  def create_entry(date, title, body)
    post "/api/v1/journal_entries",
         params: { journal_entry: { date: date, title: title, body: body } },
         headers: auth_header,
         as: :json
    assert_response :created
    JSON.parse(response.body)
  end
end
