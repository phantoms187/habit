require "test_helper"

class Api::V1::ReusableEventsControllerTest < ActionDispatch::IntegrationTest
  test "requires authentication" do
    get "/api/v1/reusable_events"
    assert_response :service_unavailable
  end

  test "creates, lists, shows, updates, and deletes a reusable event" do
    stub_clerk_auth! do
      post "/api/v1/reusable_events",
           params: { reusable_event: { title: " Walk ", category: "dogs", daily_task: true } },
           headers: auth_header,
           as: :json
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal "Walk", created["title"]
      assert_equal "dogs", created["category"]
      assert_equal true, created["daily_task"]
      assert_equal @clerk_user.id, ReusableEvent.find(created["id"]).user_id

      get "/api/v1/reusable_events", headers: auth_header
      assert_response :success
      assert_equal [ created ], JSON.parse(response.body)

      get "/api/v1/reusable_events/#{created["id"]}", headers: auth_header
      assert_response :success
      assert_equal created, JSON.parse(response.body)

      patch "/api/v1/reusable_events/#{created["id"]}",
            params: {
              reusable_event: { title: "Run", category: "errands", category_color: "#112233", daily_task: false }
            },
            headers: auth_header,
            as: :json
      assert_response :success
      updated = JSON.parse(response.body)
      assert_equal "Run", updated["title"]
      assert_equal "errands", updated["category"]
      assert_equal "#112233", updated["category_color"]
      assert_equal false, updated["daily_task"]

      patch "/api/v1/reusable_events/#{created["id"]}",
            params: { reusable_event: { category: nil, category_color: nil } },
            headers: auth_header,
            as: :json
      assert_response :success
      cleared = JSON.parse(response.body)
      assert_equal "Run", cleared["title"]
      assert_nil cleared["category"]
      assert_nil cleared["category_color"]

      delete "/api/v1/reusable_events/#{created["id"]}", headers: auth_header
      assert_response :no_content
      assert_not ReusableEvent.exists?(created["id"])
    end
  end

  test "defaults to a daily task and keeps a saved false on update" do
    stub_clerk_auth! do
      post "/api/v1/reusable_events",
           params: { reusable_event: { title: "Walk" } },
           headers: auth_header,
           as: :json
      assert_response :created
      created = JSON.parse(response.body)
      assert_equal true, created["daily_task"]

      ReusableEvent.find(created["id"]).update!(daily_task: false)
      patch "/api/v1/reusable_events/#{created["id"]}",
            params: { reusable_event: { title: "Stroll" } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal false, JSON.parse(response.body)["daily_task"]
    end
  end

  test "ignores a supplied user_id" do
    other = User.create!(clerk_user_id: "user_other_reusable_owner")
    stub_clerk_auth! do
      post "/api/v1/reusable_events",
           params: { reusable_event: { title: "Mine", user_id: other.id } },
           headers: auth_header,
           as: :json
      assert_response :created
      assert_equal @clerk_user.id, ReusableEvent.find(JSON.parse(response.body)["id"]).user_id
    end
  end

  test "hides another user's reusable event" do
    other = User.create!(clerk_user_id: "user_other_reusable")
    foreign = other.reusable_events.create!(title: "Secret")

    stub_clerk_auth! do
      get "/api/v1/reusable_events", headers: auth_header
      assert_response :success
      assert_equal [], JSON.parse(response.body)

      get "/api/v1/reusable_events/#{foreign.id}", headers: auth_header
      assert_response :not_found

      patch "/api/v1/reusable_events/#{foreign.id}",
            params: { reusable_event: { title: "Nope" } },
            headers: auth_header,
            as: :json
      assert_response :not_found

      delete "/api/v1/reusable_events/#{foreign.id}", headers: auth_header
      assert_response :not_found
      assert_equal "Secret", foreign.reload.title
    end
  end

  test "rejects a blank title" do
    stub_clerk_auth! do
      post "/api/v1/reusable_events",
           params: { reusable_event: { title: "  " } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity
    end
  end
end
