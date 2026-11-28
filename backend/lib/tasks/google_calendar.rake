# Local / cron entry points for Google Calendar poll + per-user pull.
#
#   bundle exec rake google_calendar:poll
#   bundle exec rake google_calendar:poll DRY_RUN=1
#   bundle exec rake google_calendar:poll:now   # perform_now alias
#   bundle exec rake google_calendar:pull USER_ID=1   # sync one user (perform_now)
#
# Recurring: every GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES (default 5).
# Wire via Render Cron or Solid Queue recurring.yml — no Sidekiq in this app yet.
# Prefer google_calendar:pull / PollJob.perform_now locally; :async enqueue from
# rake poll can exit before jobs finish.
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

  desc "Pull Google Calendar → habit for one user (synchronous). USER_ID= required."
  task pull: :environment do
    user_id = ENV["USER_ID"].presence || ENV["user_id"].presence
    abort "Usage: bundle exec rake google_calendar:pull USER_ID=<id>" if user_id.blank?

    user = User.find_by(id: user_id)
    abort "No user with id=#{user_id}" unless user

    result = GoogleCalendarPollJob.perform_now(user.id)
    puts "GoogleCalendarPollJob(user_id=#{user.id}) =>"
    if result.is_a?(Hash)
      result.each { |k, v| puts "  #{k}: #{v.inspect}" }
    else
      puts "  #{result.inspect}"
    end
  end
end
