require "test_helper"

class TimesThisMonthEntryTest < ActiveSupport::TestCase
  test "rejects a negative count" do
    user = User.create!(clerk_user_id: "user_model_times")
    entry = user.times_this_month_entries.build(title: "Gym", count: -1, month: "2026-12")
    assert_not entry.valid?
  end
end
