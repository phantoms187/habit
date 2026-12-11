require "test_helper"

class Api::V1::DaysUntilEntriesControllerTest < ActionDispatch::IntegrationTest
  test "requires authentication" do
    get "/api/v1/days_until_entries"
    assert_response :service_unavailable
  end

  test "creates, lists, shows, updates, and deletes a countdown" do
    stub_clerk_auth! do
      assert_difference -> { DaysUntilEntry.count }, 1 do
        post "/api/v1/days_until_entries",
             params: { days_until_entry: { title: "Birthday", date: "2026-12-21" } },
             headers: auth_header,
             as: :json
      end
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "Birthday", created["title"]
      assert_equal "2026-12-21", created["date"]
      assert_equal @clerk_user.id, DaysUntilEntry.find(created["id"]).user_id

      get "/api/v1/days_until_entries", headers: auth_header
      assert_response :success
      assert_equal [ "Birthday" ], JSON.parse(response.body).map { |row| row["title"] }

      get "/api/v1/days_until_entries/#{created["id"]}", headers: auth_header
      assert_response :success
      assert_equal "Birthday", JSON.parse(response.body)["title"]

      patch "/api/v1/days_until_entries/#{created["id"]}",
            params: { days_until_entry: { title: "Party", date: "2026-12-11" } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal "Party", JSON.parse(response.body)["title"]
      assert_equal "2026-12-11", JSON.parse(response.body)["date"]

      delete "/api/v1/days_until_entries/#{created["id"]}", headers: auth_header
      assert_response :no_content
      assert_not DaysUntilEntry.exists?(created["id"])
    end
  end

  test "lists countdowns by date and keeps past dates" do
    stub_clerk_auth! do
      @clerk_user.days_until_entries.create!(title: "Later", target_date: Date.new(2026, 12, 21))
      @clerk_user.days_until_entries.create!(title: "Past", target_date: Date.new(2026, 12, 8))

      get "/api/v1/days_until_entries", headers: auth_header
      assert_response :success
      assert_equal [ "Past", "Later" ], JSON.parse(response.body).map { |row| row["title"] }
    end
  end

  test "hides another user's countdown" do
    other = User.create!(clerk_user_id: "user_other_days_until")
    foreign = other.days_until_entries.create!(title: "Secret", target_date: Date.new(2026, 12, 25))

    stub_clerk_auth! do
      get "/api/v1/days_until_entries", headers: auth_header
      assert_response :success
      assert_equal [], JSON.parse(response.body)

      patch "/api/v1/days_until_entries/#{foreign.id}",
            params: { days_until_entry: { title: "Nope" } },
            headers: auth_header,
            as: :json
      assert_response :not_found

      delete "/api/v1/days_until_entries/#{foreign.id}", headers: auth_header
      assert_response :not_found
      assert DaysUntilEntry.exists?(foreign.id)
    end
  end

  test "rejects a blank title" do
    stub_clerk_auth! do
      post "/api/v1/days_until_entries",
           params: { days_until_entry: { title: "  ", date: "2026-12-21" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity
    end
  end
end
