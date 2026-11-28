# Recurring entry point: every few minutes, poll Google → habit for connected users.
#
# Interval: ENV["GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES"] (default 5).
# Scheduler: rake google_calendar:poll (Render cron / Solid Queue recurring) —
# the app has no Sidekiq yet. See google-calendar-sync.md (repo root).
#
# Conflict policy on apply: Google always wins (ConflictResolver).
class GoogleCalendarSchedulePollJob < ApplicationJob
  queue_as :default

  DEFAULT_INTERVAL_MINUTES = 5

  class << self
    def interval_minutes
      raw = ENV.fetch("GOOGLE_CALENDAR_POLL_INTERVAL_MINUTES", DEFAULT_INTERVAL_MINUTES.to_s)
      Integer(raw)
    rescue ArgumentError, TypeError
      DEFAULT_INTERVAL_MINUTES
    end
  end

  # dry_run: true → never call Google; report noop/dry-run paths clearly.
  # async: false → PollJob.perform_now per user (HTTP cron / no durable worker).
  def perform(dry_run: false, async: true)
    interval = self.class.interval_minutes
    oauth_configured = GoogleCalendar::OauthClient.configured?

    scope = GoogleCalendarConnection.where.not(refresh_token: [ nil, "" ])
    user_ids = scope.distinct.pluck(:user_id)

    if user_ids.empty?
      return summary(
        status: :noop,
        reason: "no_connected_users",
        detail: "No google_calendar_connections with a refresh_token — nothing to poll.",
        interval_minutes: interval,
        oauth_configured: oauth_configured,
        dry_run: dry_run,
        async: async,
        enqueued: []
      )
    end

    # DRY_RUN always short-circuits before Google / enqueue (OAuth may be absent).
    if dry_run
      return summary(
        status: :dry_run,
        reason: "dry_run",
        detail: "Would enqueue GoogleCalendarPollJob for connected users; Google API not called.",
        interval_minutes: interval,
        oauth_configured: oauth_configured,
        dry_run: true,
        async: async,
        connected_user_ids: user_ids,
        enqueued: []
      )
    end

    unless oauth_configured
      return summary(
        status: :noop,
        reason: "oauth_not_configured",
        detail: GoogleCalendar::OauthClient.missing_config_message,
        interval_minutes: interval,
        oauth_configured: false,
        dry_run: false,
        async: async,
        connected_user_ids: user_ids,
        enqueued: []
      )
    end

    if async
      user_ids.each { |id| GoogleCalendarPollJob.perform_later(id) }

      return summary(
        status: :enqueued,
        reason: "ok",
        detail: "Enqueued per-user GoogleCalendarPollJob (pull applies Google-wins conflicts).",
        interval_minutes: interval,
        oauth_configured: true,
        dry_run: false,
        async: true,
        connected_user_ids: user_ids,
        enqueued: user_ids
      )
    end

    results = user_ids.map { |id| { user_id: id, result: GoogleCalendarPollJob.perform_now(id) } }

    summary(
      status: :completed,
      reason: "ok",
      detail: "Ran GoogleCalendarPollJob.perform_now for connected users (cron / no worker).",
      interval_minutes: interval,
      oauth_configured: true,
      dry_run: false,
      async: false,
      connected_user_ids: user_ids,
      enqueued: user_ids,
      results: results
    )
  end

  private

  def summary(**attrs)
    Rails.logger.info("[GoogleCalendarSchedulePollJob] #{attrs.inspect}")
    attrs
  end
end
