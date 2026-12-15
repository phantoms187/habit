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

  test "defaults completed to false and inserts new todos at the top" do
    first = @day.todos.create!(title: "First")
    second = @day.todos.create!(title: "Second")

    assert_equal false, first.completed
    assert_equal 1, first.reload.position
    assert_equal 0, second.position
    assert_equal [ "Second", "First" ], @day.todos.ordered.map(&:title)
  end

  test "accepts preset category and custom hex color" do
    todo = @day.todos.create!(title: "Walk dogs", category: "dogs")
    custom = @day.todos.create!(
      title: "Call dentist",
      category: "errands",
      category_color: "#a1b2c3"
    )

    assert_equal "dogs", todo.category
    assert_nil todo.category_color
    assert_equal "errands", custom.category
    assert_equal "#A1B2C3", custom.category_color
    assert_equal "dogs", todo.payload[:category]
    assert_equal "#A1B2C3", custom.payload[:category_color]
  end

  test "rejects invalid category color" do
    todo = @day.todos.new(title: "Bad color", category_color: "red")

    assert_not todo.valid?
    assert_includes todo.errors[:category_color], "must be #RRGGBB"
  end
end
