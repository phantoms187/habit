require "test_helper"

class Api::V1::DaysControllerTest < ActionDispatch::IntegrationTest
  test "show creates a day when it does not exist" do
    date = Date.current.iso8601

    get "/api/v1/days/#{date}"

    assert_response :success
    body = JSON.parse(response.body)
    assert_equal date, body["date"]
    assert_equal [], body["todos"]
    assert_equal Day::DEFAULT_WAKE_AT, body["wake_at"]
    assert_equal Day::DEFAULT_BED_AT, body["bed_at"]
  end


  test "show rejects an invalid date" do
    get "/api/v1/days/not-a-date"

    assert_response :bad_request
  end
end
