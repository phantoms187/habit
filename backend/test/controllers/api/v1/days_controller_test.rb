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
end
