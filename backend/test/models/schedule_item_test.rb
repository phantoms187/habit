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

  test "accepts overnight times that end on the next day" do
    item = @day.schedule_items.new(title: "Book cab", starts_at: "23:30", ends_at: "00:30")
    late = @day.schedule_items.new(title: "Flight", starts_at: "23:59", ends_at: "03:55")

    assert item.valid?
    assert late.valid?
  end

  test "accepts events at any time of day" do
    early = @day.schedule_items.new(title: "Early", starts_at: "00:00", ends_at: "00:30")
    late = @day.schedule_items.new(title: "Late", starts_at: "23:30", ends_at: "23:59")

    assert early.valid?
    assert late.valid?
  end

  test "accepts all-day near-midnight spans" do
    item = @day.schedule_items.new(title: "Holiday", starts_at: "00:01", ends_at: "23:58")

    assert item.valid?
    assert item.all_day?
  end

  test "fills all-day sentinels when start and end are blank" do
    item = @day.schedule_items.new(title: "Holiday", starts_at: "", ends_at: "")

    assert item.valid?
    assert_equal "00:01", item.starts_at
    assert_equal "23:58", item.ends_at
  end

  test "defaults to a regular event and exposes the daily task flag" do
    item = @day.schedule_items.create!(title: "Walk", starts_at: "09:00")
    assert_equal false, item.payload[:daily_task]

    item.update!(daily_task: true)
    assert_equal true, item.reload.payload[:daily_task]
  end

  test "rejects a nil daily task flag" do
    item = @day.schedule_items.new(title: "Walk", starts_at: "09:00", daily_task: nil)

    assert_not item.valid?
    assert item.errors[:daily_task].any?
  end
end
