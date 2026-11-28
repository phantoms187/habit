# Local / cron entry points for Google Calendar poll (sketch).
#
#   bundle exec rake google_calendar:poll
#   bundle exec rake google_calendar:poll DRY_RUN=1
#   bundle exec rake google_calendar:poll:now   # perform_now alias
#
# Recurring: every GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES (default 5).
# Wire via Render Cron or Solid Queue recurring.yml — no Sidekiq in this app yet.
namespace :google_calendar do
  desc "Run scheduled Google Calendar poll (enqueue per connected user). DRY_RUN=1 for noop path."
  task poll: :environment do
    dry_run = ActiveModel::Type::Boolean.new.cast(ENV.fetch("DRY_RUN", "0"))
    result = GoogleCalendarSchedulePollJob.perform_now(dry_run: dry_run)
    puts "GoogleCalendarSchedulePollJob =>"
    result.each { |k, v| puts "  #{k}: #{v.inspect}" }
  end

  namespace :poll do
    desc "Alias for google_calendar:poll using perform_now (same as parent task)."
    task now: :poll
  end
end
