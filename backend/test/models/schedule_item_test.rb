require "test_helper"

class ScheduleItemTest < ActiveSupport::TestCase
  setup do
    @day = Day.create!(date: Date.current, wake_at: "07:00", bed_at: "22:00")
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

  test "requires wake and bed before creating events" do
    bare = Day.create!(date: Date.current + 1)
    # Defaults fill on create; clear them to exercise the guard.
    bare.update_columns(wake_at: nil, bed_at: nil)
    item = bare.schedule_items.new(title: "Walk", starts_at: "08:00")

    assert_not item.valid?
    assert_includes item.errors[:base], "Set wake-up and bedtime before adding events"
  end

  test "rejects starts outside wake and bed" do
    item = @day.schedule_items.new(title: "Walk", starts_at: "06:00")

    assert_not item.valid?
    assert_includes item.errors[:starts_at], "must be between wake-up and bedtime"
  end

  test "accepts events inside wake and bed" do
    item = @day.schedule_items.new(title: "Walk", starts_at: "08:00", ends_at: "08:30")

    assert item.valid?
  end

  test "accepts all-day near-midnight spans outside wake and bed" do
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
end
