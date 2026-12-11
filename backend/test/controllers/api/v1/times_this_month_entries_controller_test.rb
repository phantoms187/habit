require "test_helper"

class Api::V1::TimesThisMonthEntriesControllerTest < ActionDispatch::IntegrationTest
  test "creates, lists, shows, updates, and deletes a tracker" do
    stub_clerk_auth! do
      assert_difference -> { TimesThisMonthEntry.count }, 1 do
        post "/api/v1/times_this_month_entries?month=2026-12",
             params: { times_this_month_entry: { title: "Gym" } },
             headers: auth_header,
             as: :json
      end
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "Gym", created["title"]
      assert_equal 0, created["count"]
      assert_equal "2026-12", created["month"]
      assert_equal @clerk_user.id, TimesThisMonthEntry.find(created["id"]).user_id

      patch "/api/v1/times_this_month_entries/#{created["id"]}?month=2026-12",
            params: { times_this_month_entry: { count: 3 } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal 3, JSON.parse(response.body)["count"]

      patch "/api/v1/times_this_month_entries/#{created["id"]}?month=2026-12",
            params: { times_this_month_entry: { title: "Lift" } },
            headers: auth_header,
            as: :json
      assert_response :success
      body = JSON.parse(response.body)
      assert_equal "Lift", body["title"]
      assert_equal 3, body["count"]

      get "/api/v1/times_this_month_entries?month=2026-12", headers: auth_header
      assert_response :success
      assert_equal [ "Lift" ], JSON.parse(response.body).map { |row| row["title"] }

      get "/api/v1/times_this_month_entries/#{created["id"]}?month=2026-12", headers: auth_header
      assert_response :success
      assert_equal 3, JSON.parse(response.body)["count"]

      delete "/api/v1/times_this_month_entries/#{created["id"]}", headers: auth_header
      assert_response :no_content
      assert_not TimesThisMonthEntry.exists?(created["id"])
    end
  end

  test "zeros counters when the requested month changes" do
    stub_clerk_auth! do
      @clerk_user.times_this_month_entries.create!(title: "Gym", count: 5, month: "2026-11")
      @clerk_user.times_this_month_entries.create!(title: "Walk", count: 2, month: "2026-11")

      get "/api/v1/times_this_month_entries?month=2026-12", headers: auth_header
      assert_response :success
      rows = JSON.parse(response.body)
      assert_equal [ 0, 0 ], rows.map { |row| row["count"] }
      assert rows.all? { |row| row["month"] == "2026-12" }
    end
  end

  test "rejects a negative count" do
    stub_clerk_auth! do
      entry = @clerk_user.times_this_month_entries.create!(title: "Gym", count: 1, month: "2026-12")
      patch "/api/v1/times_this_month_entries/#{entry.id}?month=2026-12",
            params: { times_this_month_entry: { count: -1 } },
            headers: auth_header,
            as: :json
      assert_response :unprocessable_entity
      assert_equal 1, entry.reload.count
    end
  end

  test "hides another user's tracker" do
    other = User.create!(clerk_user_id: "user_other_times")
    foreign = other.times_this_month_entries.create!(title: "Secret", count: 4, month: "2026-12")

    stub_clerk_auth! do
      get "/api/v1/times_this_month_entries?month=2026-12", headers: auth_header
      assert_response :success
      assert_equal [], JSON.parse(response.body)

      patch "/api/v1/times_this_month_entries/#{foreign.id}",
            params: { times_this_month_entry: { count: 9 } },
            headers: auth_header,
            as: :json
      assert_response :not_found
      assert_equal 4, foreign.reload.count
    end
  end
end
