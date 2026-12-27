require "net/http"
require "json"
require "cgi"

module GoogleCalendar
  # Push a habit ScheduleItem create/update/destroy to Google Calendar.
  #
  # Called from GoogleCalendarPushJob after ScheduleItemsController mutations.
  # Skips when the user has no auto-connected Calendar (email users) or
  # suppress_google_push is set (pull echo guard). No Connect button path.
  # Daily tasks are never created or updated on Google. A Google event linked
  # before the item became a daily task is left in place, and destroying that
  # item still deletes it so a later pull cannot re-import it.
  #
  # colorId: EventMapper maps category_color hex → nearest classic event colorId.
  class PushHabitEvent
    class Error < StandardError; end
    class NotImplemented < Error; end
    class ApiError < Error; end

    EVENTS_BASE = "https://www.googleapis.com/calendar/v3/calendars".freeze
    PUSH_LOCK_OFFSET = 7_340_000_000_000

    class << self
      def call(user:, schedule_item:, action:)
        new(user: user, schedule_item: schedule_item, action: action).call
      end
    end

    def initialize(user:, schedule_item:, action:)
      @user = user
      @schedule_item = schedule_item
      @action = action.to_sym
    end

    def call
      connection = @user.google_calendar_connection
      return :skipped_no_connection unless connection
      return :skipped_no_refresh_token if connection.refresh_token.blank?
      return :skipped_oauth_not_configured unless OauthClient.configured?
      return :skipped_suppressed if @schedule_item.try(:suppress_google_push)
      return :skipped_missing_item if @schedule_item.nil? && @action != :destroy
      return :skipped_daily_task if %i[create update].include?(@action) && @schedule_item.daily_task?

      access_token = OauthClient.ensure_access_token!(connection: connection)
      calendar_id = connection.calendar_id.presence || "primary"

      case @action
      when :create, :update
        # Both insert when unlinked and patch when linked, so a replayed or
        # concurrent push cannot add a second Google event.
        with_push_lock do
          update_event!(connection: connection, calendar_id: calendar_id, access_token: access_token)
        end
      when :destroy
        destroy_event!(calendar_id: calendar_id, access_token: access_token)
      else
        raise ArgumentError, "Unknown push action: #{@action.inspect}"
      end
    end

    private

    def with_push_lock
      return yield unless @schedule_item.persisted?

      lock_key = PUSH_LOCK_OFFSET + @schedule_item.id.to_i
      ScheduleItem.connection_pool.with_connection do |db|
        db.execute("SELECT pg_advisory_lock(#{lock_key})")
        begin
          begin
            @schedule_item.reload
          rescue ActiveRecord::RecordNotFound
            return :skipped_missing_item
          end
          yield
        ensure
          db.execute("SELECT pg_advisory_unlock(#{lock_key})")
        end
      end
    end

    def create_event!(connection:, calendar_id:, access_token:)
      body = EventMapper.to_google_event(@schedule_item)
      response = request_json!(
        method: Net::HTTP::Post,
        path: "#{EVENTS_BASE}/#{CGI.escape(calendar_id)}/events",
        access_token: access_token,
        body: body
      )

      @schedule_item.suppress_google_push = true
      @schedule_item.update!(
        google_event_id: response["id"],
        google_etag: response["etag"],
        google_synced_at: Time.current,
        sync_origin: "habit"
      )
      { status: :created, google_event_id: response["id"], color_id: body["colorId"] }
    end

    def update_event!(connection:, calendar_id:, access_token:)
      event_id = @schedule_item.google_event_id.presence
      return create_event!(connection: connection, calendar_id: calendar_id, access_token: access_token) if event_id.blank?

      body = EventMapper.to_google_event(@schedule_item)
      response = request_json!(
        method: Net::HTTP::Patch,
        path: "#{EVENTS_BASE}/#{CGI.escape(calendar_id)}/events/#{CGI.escape(event_id)}",
        access_token: access_token,
        body: body
      )

      @schedule_item.suppress_google_push = true
      @schedule_item.update!(
        google_etag: response["etag"],
        google_synced_at: Time.current,
        sync_origin: "habit"
      )
      { status: :updated, google_event_id: event_id, color_id: body["colorId"] }
    end

    def destroy_event!(calendar_id:, access_token:)
      event_id = @schedule_item&.google_event_id.presence
      return :skipped_no_google_event if event_id.blank?

      request_json!(
        method: Net::HTTP::Delete,
        path: "#{EVENTS_BASE}/#{CGI.escape(calendar_id)}/events/#{CGI.escape(event_id)}",
        access_token: access_token,
        body: nil,
        allow_404: true
      )
      { status: :deleted, google_event_id: event_id }
    end

    def request_json!(method:, path:, access_token:, body:, allow_404: false)
      uri = URI.parse(path)
      token = access_token
      refreshed = false

      loop do
        response = Net::HTTP.start(
          uri.host,
          uri.port,
          use_ssl: true,
          open_timeout: 10,
          read_timeout: 30
        ) do |http|
          request = method.new(uri)
          request["Authorization"] = "Bearer #{token}"
          request["Accept"] = "application/json"
          if body
            request["Content-Type"] = "application/json"
            request.body = JSON.generate(body)
          end
          http.request(request)
        end

        code = response.code.to_i
        if code == 401 && !refreshed
          connection = @user.google_calendar_connection
          token = OauthClient.refresh_and_store!(connection: connection).access_token
          refreshed = true
          next
        end

        return {} if allow_404 && code == 404
        return {} if method == Net::HTTP::Delete && code.between?(200, 299)

        return parse_response!(response)
      end
    rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH => e
      raise ApiError, "Google Calendar push failed (#{e.message})"
    end

    def parse_response!(response)
      raw = response.body.to_s
      data = raw.blank? ? {} : JSON.parse(raw)
      code = response.code.to_i
      unless code.between?(200, 299)
        message = data["error"].is_a?(Hash) ? data.dig("error", "message") : nil
        message ||= data["error_description"].presence || data["error"].presence || "HTTP #{code}"
        raise ApiError, "Google Calendar push error: #{message} (#{code})"
      end
      data
    rescue JSON::ParserError
      raise ApiError, "Google Calendar push returned invalid JSON (HTTP #{response.code})"
    end
  end
end
