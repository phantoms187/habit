require "test_helper"

class GoogleCalendarSchedulePollJobTest < ActiveSupport::TestCase
  test "noop when no connected users" do
    result = GoogleCalendarSchedulePollJob.perform_now(dry_run: true)

    assert_equal :noop, result[:status]
    assert_equal "no_connected_users", result[:reason]
    assert_equal GoogleCalendarSchedulePollJob.interval_minutes, result[:interval_minutes]
    assert_equal [], result[:enqueued]
  end

  test "default interval is a few minutes" do
    assert_equal 5, GoogleCalendarSchedulePollJob::DEFAULT_INTERVAL_MINUTES
    assert_operator GoogleCalendarSchedulePollJob.interval_minutes, :>=, 1
    assert_operator GoogleCalendarSchedulePollJob.interval_minutes, :<=, 15
  end
end
