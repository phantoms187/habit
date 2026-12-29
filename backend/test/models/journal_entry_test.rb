require "test_helper"

class JournalEntryTest < ActiveSupport::TestCase
  setup do
    @user = User.create!(clerk_user_id: "user_journal_model")
  end

  test "allows several entries on the same date" do
    date = Date.new(2026, 12, 28)
    first = @user.journal_entries.create!(date: date, title: "Morning", body: "Walked.")
    second = @user.journal_entries.create!(date: date, title: "Evening", body: "Read.")

    assert_equal [ first, second ], @user.journal_entries.ordered.to_a
  end

  test "requires a date and some content" do
    entry = @user.journal_entries.new(title: " ", body: "")

    assert_not entry.valid?
    assert_includes entry.errors[:date], "can't be blank"
    assert_includes entry.errors[:base], "Add a title or some entry text."
  end
end
