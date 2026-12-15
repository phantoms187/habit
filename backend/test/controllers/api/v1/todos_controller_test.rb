require "test_helper"

class Api::V1::TodosControllerTest < ActionDispatch::IntegrationTest
  setup do
    @date = Date.current.iso8601
  end

  test "creates a todo for a date" do
    stub_clerk_auth! do
      assert_difference -> { Todo.count }, 1 do
        post "/api/v1/todos",
             params: { date: @date, todo: { title: "Make tea" } },
             headers: auth_header,
             as: :json
      end

      assert_response :created
      assert_equal "Make tea", JSON.parse(response.body)["title"]
    end
  end

  test "creates a todo with agenda category fields" do
    stub_clerk_auth! do
      post "/api/v1/todos",
           params: {
             date: @date,
             todo: { title: "Walk", category: "dogs", category_color: nil }
           },
           headers: auth_header,
           as: :json

      assert_response :created
      body = JSON.parse(response.body)
      assert_equal "dogs", body["category"]
      assert_nil body["category_color"]
    end
  end

  test "updates and deletes a todo" do
    stub_clerk_auth! do
      day = @clerk_user.days.create!(date: Date.current)
      todo = day.todos.create!(title: "Open windows")

      patch "/api/v1/todos/#{todo.id}",
            params: { todo: { completed: true, category: "health" } },
            headers: auth_header,
            as: :json
      assert_response :success
      body = JSON.parse(response.body)
      assert_equal true, body["completed"]
      assert_equal "health", body["category"]

      delete "/api/v1/todos/#{todo.id}", headers: auth_header
      assert_response :no_content
      assert_not Todo.exists?(todo.id)
    end
  end
end
