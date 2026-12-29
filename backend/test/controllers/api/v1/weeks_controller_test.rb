require "test_helper"

class Api::V1::WeeksControllerTest < ActionDispatch::IntegrationTest
  test "show requires authentication" do
    get "/api/v1/weeks/2026-12-27"

    assert_response :service_unavailable
  end

  test "show creates a week when it does not exist" do
    stub_clerk_auth! do
      get "/api/v1/weeks/2026-12-29", headers: auth_header
    end

    assert_response :success
    body = JSON.parse(response.body)
    assert_equal "2026-12-27", body["week_start"]
    assert_equal [], body["big_wins"]
    assert_equal [], body["improvements"]
    assert_equal({ "personal" => [], "work" => [], "family" => [], "dogs" => [] }, body["plans"])
  end

  test "show rejects an invalid date" do
    stub_clerk_auth! do
      get "/api/v1/weeks/not-a-date", headers: auth_header
    end

    assert_response :bad_request
  end

  test "show returns only the current user's items for that week" do
    stub_clerk_auth!(clerk_user_id: "user_week_a") do
      week = @clerk_user.weeks.create!(week_start: Date.new(2026, 12, 27))
      week.week_review_items.create!(kind: "big_win", title: "Ran 5k")
      week.week_review_items.create!(kind: "improvement", title: "Stretch")

      get "/api/v1/weeks/2026-12-27", headers: auth_header
      body = JSON.parse(response.body)
      assert_equal [ "Ran 5k" ], body["big_wins"].map { |item| item["title"] }
      assert_equal [ "Stretch" ], body["improvements"].map { |item| item["title"] }

      get "/api/v1/weeks/2027-01-03", headers: auth_header
      assert_equal [], JSON.parse(response.body)["big_wins"]
    end

    stub_clerk_auth!(clerk_user_id: "user_week_b") do
      get "/api/v1/weeks/2026-12-27", headers: auth_header
      body = JSON.parse(response.body)
      assert_equal [], body["big_wins"]
      assert_equal [], body["improvements"]
    end
  end
end
