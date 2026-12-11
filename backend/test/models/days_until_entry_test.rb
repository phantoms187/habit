require "test_helper"

class DaysUntilEntryTest < ActiveSupport::TestCase
  test "requires a title and target date" do
    user = User.create!(clerk_user_id: "user_model_days_until")
    entry = user.days_until_entries.build(title: "", target_date: nil)
    assert_not entry.valid?
  end
end
