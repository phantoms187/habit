require "test_helper"
require "base64"

class Api::V1::RecordingsControllerTest < ActionDispatch::IntegrationTest
  test "creates, lists by date, and deletes a recording for the signed-in user" do
    stub_clerk_auth! do
      audio = Base64.strict_encode64("RIFF-demo")
      assert_difference -> { Recording.count }, 1 do
        post "/api/v1/recordings",
             params: {
               recording: {
                 name: "Voice note",
                 date: "2026-12-11",
                 mime_type: "audio/wav",
                 data_base64: audio
               }
             },
             headers: auth_header,
             as: :json
      end
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "Voice note", created["name"]
      assert_equal "2026-12-11", created["date"]
      assert_equal "RIFF-demo".bytesize, created["byte_size"]
      assert_equal @clerk_user.id, Recording.find(created["id"]).user_id

      get "/api/v1/recordings?date=2026-12-11", headers: auth_header
      assert_response :success
      assert_equal [ "Voice note" ], JSON.parse(response.body).map { |row| row["name"] }

      get "/api/v1/recordings?date=2026-12-12", headers: auth_header
      assert_response :success
      assert_empty JSON.parse(response.body)

      get "/api/v1/recordings/#{created["id"]}/audio", headers: auth_header
      assert_response :success
      assert_equal "RIFF-demo", response.body

      delete "/api/v1/recordings/#{created["id"]}", headers: auth_header
      assert_response :no_content
      assert_not Recording.exists?(created["id"])
    end
  end

  test "does not return another user's recordings" do
    stub_clerk_auth! do
      other = User.create!(clerk_user_id: "user_other_recordings")
      foreign = other.recordings.create!(
        name: "Secret",
        recorded_on: Date.new(2026, 12, 11),
        mime_type: "audio/wav",
        audio: "nope"
      )

      get "/api/v1/recordings?date=2026-12-11", headers: auth_header
      assert_response :success
      assert_empty JSON.parse(response.body)

      delete "/api/v1/recordings/#{foreign.id}", headers: auth_header
      assert_response :not_found
      assert Recording.exists?(foreign.id)
    end
  end
end
