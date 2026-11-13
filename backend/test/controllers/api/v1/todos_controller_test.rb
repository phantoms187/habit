require "test_helper"

class Api::V1::TodosControllerTest < ActionDispatch::IntegrationTest
  setup do
    @date = Date.current.iso8601
  end

  test "creates a todo for a date" do
    assert_difference -> { Todo.count }, 1 do
      post "/api/v1/todos", params: { date: @date, todo: { title: "Make tea" } }, as: :json
    end

    assert_response :created
    assert_equal "Make tea", JSON.parse(response.body)["title"]
  end

  test "updates and deletes a todo" do
    day = Day.create!(date: Date.current)
    todo = day.todos.create!(title: "Open windows")

    patch "/api/v1/todos/#{todo.id}", params: { todo: { completed: true } }, as: :json
    assert_response :success
    assert_equal true, JSON.parse(response.body)["completed"]

    delete "/api/v1/todos/#{todo.id}"
    assert_response :no_content
    assert_not Todo.exists?(todo.id)
  end
end
