require "test_helper"

class WeekTest < ActiveSupport::TestCase
  setup do
    @user = User.create!(clerk_user_id: "user_week_model")
  end

  test "normalizes week_start to Sunday" do
    week = @user.weeks.create!(week_start: Date.new(2026, 12, 30))

    assert_equal Date.new(2026, 12, 27), week.week_start
  end

  test "allows one week per user and start date" do
    @user.weeks.create!(week_start: Date.new(2026, 12, 27))
    duplicate = @user.weeks.new(week_start: Date.new(2026, 12, 27))

    assert_not duplicate.valid?
    other = User.create!(clerk_user_id: "user_week_other")
    assert other.weeks.create(week_start: Date.new(2026, 12, 27)).persisted?
  end

  test "inserts new review items at the top of their kind list" do
    week = @user.weeks.create!(week_start: Date.new(2026, 12, 27))
    first = week.week_review_items.create!(kind: "big_win", title: "First")
    second = week.week_review_items.create!(kind: "big_win", title: "Second")
    other = week.week_review_items.create!(kind: "improvement", title: "Sleep earlier")

    assert_equal 1, first.reload.position
    assert_equal 0, second.position
    assert_equal 0, other.position
    assert_equal [ "Second", "First" ], week.payload[:big_wins].map { |item| item[:title] }
    assert_equal [ "Sleep earlier" ], week.payload[:improvements].map { |item| item[:title] }
  end

  test "rejects unknown review item kinds" do
    week = @user.weeks.create!(week_start: Date.new(2026, 12, 27))

    assert_not week.week_review_items.new(kind: "excitement", title: "Nope").valid?
  end

  test "destroying a user removes their weeks and review items" do
    week = @user.weeks.create!(week_start: Date.new(2026, 12, 27))
    item = week.week_review_items.create!(kind: "big_win", title: "Finished")

    @user.destroy!

    assert_not Week.exists?(week.id)
    assert_not WeekReviewItem.exists?(item.id)
  end
end
