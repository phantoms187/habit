require "test_helper"

class DayTest < ActiveSupport::TestCase
  setup do
    @user = User.create!(clerk_user_id: "user_day_test")
  end

  test "requires a unique date per user" do
    @user.days.create!(date: Date.current)
    duplicate = @user.days.new(date: Date.current)

    assert_not duplicate.valid?
    assert_includes duplicate.errors[:date], "has already been taken"
  end

  test "payload includes nested records" do
    day = @user.days.create!(date: Date.current)
    day.todos.create!(title: "Water plants")
    day.notes.create!(body: "Keep it simple.")

    payload = day.payload

    assert_equal Date.current.iso8601, payload[:date]
    assert_equal 1, payload[:todos].length
    assert_equal 1, payload[:notes].length
  end

  test "defaults wake and bed on create" do
    day = @user.days.create!(date: Date.current)

    assert_equal Day::DEFAULT_WAKE_AT, day.wake_at
    assert_equal Day::DEFAULT_BED_AT, day.bed_at
  end
end
