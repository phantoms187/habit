require "test_helper"

class ScheduleItemTest < ActiveSupport::TestCase
  setup do
    @day = Day.create!(date: Date.current)
  end

  test "requires a valid start time" do
    item = @day.schedule_items.new(title: "Walk", starts_at: "9am")

    assert_not item.valid?
    assert_includes item.errors[:starts_at], "must be HH:MM"
  end

  test "requires end time to be after start time" do
    item = @day.schedule_items.new(title: "Walk", starts_at: "10:00", ends_at: "09:00")

    assert_not item.valid?
    assert_includes item.errors[:ends_at], "must be after the start time"
  end
end
