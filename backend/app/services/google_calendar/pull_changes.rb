require "net/http"
require "json"
require "cgi"

module GoogleCalendar
  # Pull Google Calendar changes into habit schedule items.
  #
  # v1: events.list + syncToken (polling). Watch webhooks only enqueue this.
  # Conflicts: ConflictResolver → Google wins (overwrite local ScheduleItem).
  #
  # Pulls every calendar from calendarList.list (paginated), not only primary.
  # Full sync omits timeMin/timeMax (effectively unbounded); keeps maxResults +
  # nextPageToken pagination. Per-calendar syncTokens stored as JSON on the
  # connection row.
  class PullChanges
    class Error < StandardError; end
    class NotImplemented < Error; end
    class ApiError < Error; end

    EVENTS_BASE = "https://www.googleapis.com/calendar/v3/calendars".freeze
    CALENDAR_LIST_URL = "https://www.googleapis.com/calendar/v3/users/me/calendarList".freeze
    MAX_RESULTS = 250

    class << self
      def call(user:, dry_run: false, full: false)
        new(user: user, dry_run: dry_run, full: full).call
      end
    end

    def initialize(user:, dry_run: false, full: false)
      @user = user
      @dry_run = dry_run
      @full = full
      @stats = { created: 0, updated: 0, deleted: 0, skipped: 0 }
    end

    def call
      connection = @user.google_calendar_connection
      return :skipped_no_connection unless connection
      return :skipped_no_refresh_token if connection.refresh_token.blank?
      return :dry_run_noop if @dry_run
      return :skipped_oauth_not_configured unless OauthClient.configured?

      access_token = OauthClient.ensure_access_token!(connection: connection)
      # Warm classic palette cache (colors.get); ignore failures — Colors falls back.
      Colors.event_palette(access_token: access_token)
      @access_token = access_token

      calendars = list_calendars(access_token: access_token)
      if calendars.empty?
        calendars = [ { "id" => connection.calendar_id.presence || "primary" } ]
      end
      calendar_ids = calendars.filter_map { |cal| cal["id"].presence }.uniq

      # Legacy plain tokens came from the first primary-only pull, which also
      # skipped all-day events. Ignore them so the next pull backfills.
      sync_tokens = full_sync?(connection) ? {} : parse_sync_tokens(connection.sync_token)
      events_with_bg = []
      next_sync_tokens = {}
      primary_bg = nil
      preferred_id = connection.calendar_id.presence || "primary"

      calendars.each do |cal|
        calendar_id = cal["id"].presence
        next if calendar_id.blank?

        bg = Colors.calendar_background(cal, access_token: access_token).presence ||
             Colors.normalize_hex(connection.calendar_background_color)
        primary_bg = bg if calendar_id == preferred_id || primary_bg.nil?

        cal_events, next_token = fetch_all_events(
          connection: connection,
          calendar_id: calendar_id,
          access_token: access_token,
          sync_token: sync_tokens[calendar_id]
        )
        cal_events.each { |event| events_with_bg << [ event, bg ] }
        if next_token.present?
          next_sync_tokens[calendar_id] = next_token
        elsif sync_tokens[calendar_id].present?
          next_sync_tokens[calendar_id] = sync_tokens[calendar_id]
        end
      end

      events_with_bg.each { |event, bg| apply_event!(event, calendar_background: bg) }

      connection.update!(
        sync_token: encode_sync_tokens(next_sync_tokens).presence || connection.sync_token,
        last_pulled_at: Time.current,
        calendar_background_color: primary_bg
      )

      {
        status: :ok,
        created: @stats[:created],
        updated: @stats[:updated],
        deleted: @stats[:deleted],
        skipped: @stats[:skipped],
        event_count: events_with_bg.size,
        calendar_count: calendar_ids.size
      }
    end

    private

    def list_calendars(access_token:)
      items = []
      page_token = nil
      token = access_token
      refreshed = false

      loop do
        body =
          begin
            request_calendar_list_page(access_token: token, page_token: page_token)
          rescue ApiError => e
            if !refreshed && unauthorized?(e)
              connection = @user.google_calendar_connection
              token = OauthClient.refresh_and_store!(connection: connection).access_token
              refreshed = true
              retry
            end
            raise
          end

        items.concat(Array(body["items"]))
        page_token = body["nextPageToken"]
        break if page_token.blank?
      end

      items
    end

    def request_calendar_list_page(access_token:, page_token:)
      uri = URI.parse(CALENDAR_LIST_URL)
      params = { maxResults: MAX_RESULTS }
      params[:pageToken] = page_token if page_token.present?
      uri.query = URI.encode_www_form(params)

      response = Net::HTTP.start(
        uri.host,
        uri.port,
        use_ssl: true,
        open_timeout: 10,
        read_timeout: 30
      ) do |http|
        request = Net::HTTP::Get.new(uri)
        request["Authorization"] = "Bearer #{access_token}"
        request["Accept"] = "application/json"
        http.request(request)
      end

      parse_events_response!(response)
    rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH => e
      raise ApiError, "Google Calendar request failed (#{e.message})"
    end

    def fetch_all_events(connection:, calendar_id:, access_token:, sync_token:)
      if sync_token.present?
        begin
          return list_paginated(
            calendar_id: calendar_id,
            access_token: access_token,
            sync_token: sync_token
          )
        rescue ApiError => e
          raise unless gone_sync_token?(e)

          Rails.logger.info(
            "[GoogleCalendar::PullChanges] syncToken expired (410) for #{calendar_id}; full sync"
          )
          clear_calendar_sync_token!(connection, calendar_id)
        end
      end

      list_paginated(
        calendar_id: calendar_id,
        access_token: access_token,
        sync_token: nil
      )
    end

    def clear_calendar_sync_token!(connection, calendar_id)
      tokens = parse_sync_tokens(connection.sync_token)
      tokens.delete(calendar_id)
      connection.update!(sync_token: encode_sync_tokens(tokens).presence)
    end

    def gone_sync_token?(error)
      message = error.message.to_s
      message.include?("(410)") || message.downcase.include?("gone")
    end

    def list_paginated(calendar_id:, access_token:, sync_token:)
      items = []
      page_token = nil
      next_sync_token = nil
      token = access_token
      refreshed = false

      loop do
        body =
          begin
            request_events_page(
              calendar_id: calendar_id,
              access_token: token,
              sync_token: sync_token,
              page_token: page_token
            )
          rescue ApiError => e
            if !refreshed && unauthorized?(e)
              connection = @user.google_calendar_connection
              token = OauthClient.refresh_and_store!(connection: connection).access_token
              refreshed = true
              retry
            end
            raise
          end

        items.concat(Array(body["items"]))
        next_sync_token = body["nextSyncToken"] if body["nextSyncToken"].present?
        page_token = body["nextPageToken"]
        break if page_token.blank?
      end

      [ items, next_sync_token ]
    end

    def unauthorized?(error)
      error.message.to_s.include?("(401)")
    end

    def request_events_page(calendar_id:, access_token:, sync_token:, page_token:)
      uri = URI.parse("#{EVENTS_BASE}/#{CGI.escape(calendar_id)}/events")
      params =
        if sync_token.present?
          # syncToken cannot be mixed with timeMin/timeMax/singleEvents/etc.
          { syncToken: sync_token, maxResults: MAX_RESULTS }
        else
          # Full sync: omit timeMin/timeMax so historical + future events are
          # included (paginated). singleEvents expands recurring instances.
          {
            maxResults: MAX_RESULTS,
            singleEvents: true,
            showDeleted: true
          }
        end
      params[:pageToken] = page_token if page_token.present?

      uri.query = URI.encode_www_form(params)
      response = Net::HTTP.start(
        uri.host,
        uri.port,
        use_ssl: true,
        open_timeout: 10,
        read_timeout: 30
      ) do |http|
        request = Net::HTTP::Get.new(uri)
        request["Authorization"] = "Bearer #{access_token}"
        request["Accept"] = "application/json"
        http.request(request)
      end

      parse_events_response!(response)
    rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH => e
      raise ApiError, "Google Calendar request failed (#{e.message})"
    end

    def parse_events_response!(response)
      raw = response.body.to_s
      data =
        if raw.blank?
          {}
        else
          JSON.parse(raw)
        end

      code = response.code.to_i
      unless code.between?(200, 299)
        message = data["error"].is_a?(Hash) ? data.dig("error", "message") : nil
        message ||= data["error_description"].presence || data["error"].presence || "HTTP #{code}"
        raise ApiError, "Google Calendar error: #{message} (#{code})"
      end

      data
    rescue JSON::ParserError
      raise ApiError, "Google Calendar returned invalid JSON (HTTP #{response.code})"
    end

    def full_sync?(connection)
      @full || legacy_sync_token?(connection.sync_token)
    end

    def legacy_sync_token?(raw)
      stripped = raw.to_s.strip
      stripped.present? && !stripped.start_with?("{")
    end

    # Legacy: plain syncToken string → treat as token for "primary".
    # Current: JSON object of calendar_id => syncToken.
    def parse_sync_tokens(raw)
      return {} if raw.blank?

      stripped = raw.to_s.strip
      if stripped.start_with?("{")
        parsed = JSON.parse(stripped)
        return parsed.transform_keys(&:to_s) if parsed.is_a?(Hash)

        {}
      else
        { "primary" => stripped }
      end
    rescue JSON::ParserError
      { "primary" => raw.to_s }
    end

    def encode_sync_tokens(tokens)
      return nil if tokens.blank?

      JSON.generate(tokens)
    end

    def apply_event!(event, calendar_background: nil)
      if event["status"].to_s == "cancelled"
        handle_cancelled!(event)
        return
      end

      attrs =
        begin
          EventMapper.to_habit_attributes(
            event,
            calendar_background: calendar_background,
            access_token: @access_token
          )
        rescue EventMapper::UnmappableEvent => e
          Rails.logger.debug { "[GoogleCalendar::PullChanges] skip: #{e.message}" }
          @stats[:skipped] += 1
          return
        end

      item = find_linked_item(event)
      if item
        apply_to_existing!(item, event, attrs)
      else
        import_new!(attrs)
      end
    end

    def handle_cancelled!(event)
      item = find_linked_item(event)
      unless item
        @stats[:skipped] += 1
        return
      end

      item.suppress_google_push = true
      item.destroy!
      @stats[:deleted] += 1
    end

    def find_linked_item(event)
      event_id = event["id"].presence
      if event_id
        item = schedule_items_scope.find_by(google_event_id: event_id)
        return item if item
      end

      habit_id = EventMapper.habit_item_id_from_event(event)
      return nil if habit_id.blank?

      schedule_items_scope.find_by(id: habit_id)
    end

    def schedule_items_scope
      ScheduleItem.joins(:day).where(days: { user_id: @user.id })
    end

    def apply_to_existing!(item, event, attrs)
      google_dirty = item.google_etag.blank? || item.google_etag != event["etag"]
      habit_dirty =
        if item.google_synced_at.present?
          item.updated_at > item.google_synced_at
        else
          item.sync_origin == "habit"
        end

      decision = ConflictResolver.decide(
        schedule_item: item,
        google_event: event,
        habit_dirty: habit_dirty,
        google_dirty: google_dirty
      )

      case decision
      when :accept_google
        persist_google_attrs!(item, attrs)
        @stats[:updated] += 1
      else
        @stats[:skipped] += 1
      end
    end

    def import_new!(attrs)
      item = ScheduleItem.new
      persist_google_attrs!(item, attrs)
      @stats[:created] += 1
    end

    def persist_google_attrs!(item, attrs)
      date = attrs.fetch(:date)
      day = find_or_create_day!(date)
      ensure_day_covers!(day, attrs[:starts_at], attrs[:ends_at])

      item.suppress_google_push = true
      item.day = day
      item.assign_attributes(
        title: attrs[:title],
        starts_at: attrs[:starts_at],
        ends_at: attrs[:ends_at],
        google_event_id: attrs[:google_event_id],
        google_etag: attrs[:google_etag],
        google_synced_at: Time.current,
        sync_origin: "google",
        category_color: attrs[:category_color]
      )
      item.category = attrs[:category] if attrs.key?(:category)
      item.save!
    end

    def find_or_create_day!(date)
      day = @user.days.find_or_create_by!(date: date)
      day.ensure_default_bounds!
      day
    end

    # ScheduleItem requires starts/ends inside wake→bed; expand bounds if needed.
    def ensure_day_covers!(day, starts_at, ends_at)
      day.ensure_default_bounds!
      return if times_within_bounds?(day, starts_at, ends_at)

      # Prefer a full calendar-day window when imported Google times fall outside.
      day.update!(wake_at: "00:00", bed_at: "23:59")
      return if times_within_bounds?(day, starts_at, ends_at)

      start_m = Day.parse_minutes(starts_at)
      end_m = ends_at.present? ? Day.parse_minutes(ends_at) : start_m
      return if start_m.nil? || end_m.nil?

      wake_mins = [ start_m - 1, 0 ].max
      bed_mins = [ end_m + 1, Day::DAY_MINUTES - 1 ].min
      bed_mins = wake_mins + 1 if bed_mins <= wake_mins

      day.update!(
        wake_at: format("%02d:%02d", wake_mins / 60, wake_mins % 60),
        bed_at: format("%02d:%02d", bed_mins / 60, bed_mins % 60)
      )
    end

    def times_within_bounds?(day, starts_at, ends_at)
      return false unless day.bounds_set?
      return false unless starts_at.to_s.match?(ScheduleItem::TIME_FORMAT)

      probe = ScheduleItem.new(
        day: day,
        title: "probe",
        starts_at: starts_at,
        ends_at: ends_at.presence
      )
      probe.valid?
      probe.errors[:starts_at].empty? && probe.errors[:ends_at].empty? && probe.errors[:base].empty?
    end
  end
end
