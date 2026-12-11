require "test_helper"

class Api::V1::DogsControllerTest < ActionDispatch::IntegrationTest
  test "creates, lists, shows, updates, and deletes a dog activity" do
    stub_clerk_auth! do
      assert_difference -> { Dog.count }, 1 do
        post "/api/v1/dogs",
             params: { dog: { title: "Morning walk" } },
             headers: auth_header,
             as: :json
      end
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "Morning walk", created["title"]
      assert_equal @clerk_user.id, Dog.find(created["id"]).user_id

      post "/api/v1/dogs",
           params: { dog: { title: "Fetch" } },
           headers: auth_header,
           as: :json
      assert_response :created

      get "/api/v1/dogs", headers: auth_header
      assert_response :success
      assert_equal [ "Fetch", "Morning walk" ], JSON.parse(response.body).map { |row| row["title"] }

      get "/api/v1/dogs/#{created["id"]}", headers: auth_header
      assert_response :success
      assert_equal "Morning walk", JSON.parse(response.body)["title"]

      patch "/api/v1/dogs/#{created["id"]}",
            params: { dog: { title: "Evening walk" } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal "Evening walk", JSON.parse(response.body)["title"]

      delete "/api/v1/dogs/#{created["id"]}", headers: auth_header
      assert_response :no_content
      assert_not Dog.exists?(created["id"])
    end
  end

  test "hides another user's dog activity" do
    other = User.create!(clerk_user_id: "user_other_dogs")
    foreign = other.dogs.create!(title: "Secret walk")

    stub_clerk_auth! do
      get "/api/v1/dogs", headers: auth_header
      assert_response :success
      assert_equal [], JSON.parse(response.body)

      get "/api/v1/dogs/#{foreign.id}", headers: auth_header
      assert_response :not_found

      patch "/api/v1/dogs/#{foreign.id}",
            params: { dog: { title: "Nope" } },
            headers: auth_header,
            as: :json
      assert_response :not_found

      delete "/api/v1/dogs/#{foreign.id}", headers: auth_header
      assert_response :not_found
      assert Dog.exists?(foreign.id)
    end
  end

  test "rejects a blank title" do
    stub_clerk_auth! do
      post "/api/v1/dogs",
           params: { dog: { title: "" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity
    end
  end
end
