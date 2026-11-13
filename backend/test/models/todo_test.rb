require "test_helper"

class TodoTest < ActiveSupport::TestCase
  setup do
    @day = Day.create!(date: Date.current)
  end

  test "requires a title" do
    todo = @day.todos.new(title: "")

    assert_not todo.valid?
    assert_includes todo.errors[:title], "can't be blank"
  end

  test "defaults completed to false and assigns position" do
    first = @day.todos.create!(title: "First")
    second = @day.todos.create!(title: "Second")

    assert_equal false, first.completed
    assert_equal 0, first.position
    assert_equal 1, second.position
  end
end
