require "test_helper"

class NoteTest < ActiveSupport::TestCase
  test "requires a body" do
    day = Day.create!(date: Date.current)
    note = day.notes.new(title: "Idea", body: "")

    assert_not note.valid?
    assert_includes note.errors[:body], "can't be blank"
  end
end
