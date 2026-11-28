require "test_helper"

module GoogleCalendar
  class ConflictResolverTest < ActiveSupport::TestCase
    test "google wins when both sides are dirty" do
      decision = ConflictResolver.decide(
        schedule_item: nil,
        google_event: {},
        habit_dirty: true,
        google_dirty: true
      )

      assert_equal :accept_google, decision
      assert ConflictResolver.google_wins?
    end

    test "accepts google-only changes" do
      decision = ConflictResolver.decide(
        schedule_item: nil,
        google_event: {},
        habit_dirty: false,
        google_dirty: true
      )

      assert_equal :accept_google, decision
    end

    test "keeps habit-only changes for push path" do
      decision = ConflictResolver.decide(
        schedule_item: nil,
        google_event: {},
        habit_dirty: true,
        google_dirty: false
      )

      assert_equal :keep_habit, decision
    end

    test "noop when neither side dirty" do
      decision = ConflictResolver.decide(
        schedule_item: nil,
        google_event: {},
        habit_dirty: false,
        google_dirty: false
      )

      assert_equal :noop, decision
    end
  end
end
