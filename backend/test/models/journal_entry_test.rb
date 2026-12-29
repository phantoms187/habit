require "test_helper"

class JournalEntryTest < ActiveSupport::TestCase
  test "requires a unique date per user" do
    user = User.create!(clerk_user_id: "user_journal_model")
    user.journal_entries.create!(date: Date.new(2026, 12, 28), title: "Morning", body: "Walked.")

    duplicate = user.journal_entries.new(date: Date.new(2026, 12, 28), title: "Again", body: "Nope")
    assert_not duplicate.valid?
    assert_includes duplicate.errors[:date], "has already been taken"
  end
end
