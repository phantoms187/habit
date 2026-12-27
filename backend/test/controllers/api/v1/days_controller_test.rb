require "test_helper"

class Api::V1::DaysControllerTest < ActionDispatch::IntegrationTest
  test "show requires authentication" do
    get "/api/v1/days/#{Date.current.iso8601}"

    assert_response :service_unavailable
  end

  test "show creates a day when it does not exist" do
    date = Date.current.iso8601

    stub_clerk_auth! do
      get "/api/v1/days/#{date}", headers: auth_header
    end

    assert_response :success
    body = JSON.parse(response.body)
    assert_equal date, body["date"]
    assert_equal [], body["todos"]
    assert_not body.key?("wake_at")
    assert_not body.key?("bed_at")
  end

  test "show rejects an invalid date" do
    stub_clerk_auth! do
      get "/api/v1/days/not-a-date", headers: auth_header
    end

    assert_response :bad_request
  end

  test "show refreshes today's sample rows for the demo user only" do
    previous_id = ENV["HABIT_DEMO_USER_ID"]
    previous_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
    ENV["HABIT_DEMO_USER_ID"] = "user_demo_refresh"
    ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
    other = User.create!(clerk_user_id: "user_other_day_keep", email: "other@example.com")
    other.days.create!(date: Date.new(2026, 12, 26)).todos.create!(title: "Keep this todo", position: 0)

    travel_to Time.utc(2026, 12, 27, 3, 0, 0) do
      stub_clerk_auth!(clerk_user_id: "user_demo_refresh") do
        get "/api/v1/days/2026-12-26", headers: auth_header
      end

      assert_response :success
      body = JSON.parse(response.body)
      assert_equal "2026-12-26", body["date"]
      assert_equal 3, body["todos"].length
      assert_equal 3, body["schedule_items"].length
      assert_equal 1, body["notes"].length
      assert_equal 1, body["priorities"].length

      stub_clerk_auth!(clerk_user_id: other.clerk_user_id) do
        get "/api/v1/days/2026-12-26", headers: auth_header
      end
      other_body = JSON.parse(response.body)
      assert_equal [ "Keep this todo" ], other_body["todos"].map { |todo| todo["title"] }
      assert_equal [], other_body["schedule_items"]
    end
  ensure
    ENV["HABIT_DEMO_USER_ID"] = previous_id
    ENV["HABIT_DEFAULT_TIME_ZONE"] = previous_tz
  end
end
