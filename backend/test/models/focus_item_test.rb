require "test_helper"

class FocusItemTest < ActiveSupport::TestCase
  setup do
    @day = Day.create!(date: Date.current)
  end

  test "inserts new focus items at the top of their kind list" do
    first = @day.focus_items.create!(kind: "priority", title: "First")
    second = @day.focus_items.create!(kind: "priority", title: "Second")
    other = @day.focus_items.create!(kind: "exercise", title: "Stretch")

    assert_equal 1, first.reload.position
    assert_equal 0, second.position
    assert_equal 0, other.position
    assert_equal [ "Second", "First" ], @day.focus_items.ordered.where(kind: "priority").map(&:title)
  end
end
