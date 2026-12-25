require "net/http"
require "json"
require "cgi"

module GoogleCalendar
  # Real Google OAuth 2.0 helpers for Calendar API v3 (events scope).
  #
  # Product: tokens come from Google Clerk signup/sign-in auto-connect
  # (AutoConnectFromGoogleSignIn), not a Connect button. Optional silent
  # authorize→callback bootstrap still uses access_type=offline + prompt=consent.
  # Email users never enter this flow. See google-calendar-sync.md (repo root).
  #
  # Env: GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REDIRECT_URI.
  class OauthClient
    class Error < StandardError; end
    class NotImplemented < Error; end
    class ResponseError < Error; end

    SCOPE = "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.calendarlist.readonly".freeze
    AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth".freeze
    TOKEN_URL = "https://oauth2.googleapis.com/token".freeze
    REVOKE_URL = "https://oauth2.googleapis.com/revoke".freeze

    STATE_PURPOSE = "google_calendar_oauth".freeze
    STATE_TTL = 15.minutes
    DEFAULT_EXPIRES_IN = 3600

    class << self
      def configured?
        client_id.present? && client_secret.present? && redirect_uri.present?
      end

      def missing_config_message
        "Google Calendar OAuth is not configured. Set GOOGLE_OAUTH_CLIENT_ID, " \
          "GOOGLE_OAUTH_CLIENT_SECRET, and GOOGLE_OAUTH_REDIRECT_URI."
      end

      def client_id
        ENV["GOOGLE_OAUTH_CLIENT_ID"].to_s.strip
      end

      def client_secret
        ENV["GOOGLE_OAUTH_CLIENT_SECRET"].to_s.strip
      end

      def redirect_uri
        ENV["GOOGLE_OAUTH_REDIRECT_URI"].to_s.strip
      end

      # Build the Google authorize URL (refresh token via offline + consent).
      def authorization_url(state:)
        raise Error, missing_config_message unless configured?
        raise Error, "OAuth state is blank" if state.to_s.strip.blank?

        query = URI.encode_www_form(
          client_id: client_id,
          redirect_uri: redirect_uri,
          response_type: "code",
          scope: SCOPE,
          access_type: "offline",
          prompt: "consent",
          include_granted_scopes: "true",
          state: state.to_s
        )
        "#{AUTH_URL}?#{query}"
      end

      # Signed CSRF state bound to a Habit user_id (callback cannot send Clerk Bearer).
      def sign_state(user_id:, return_origin: nil)
        raise Error, "user_id is blank" if user_id.blank?

        payload = { "uid" => user_id.to_s, "purpose" => STATE_PURPOSE }
        origin = allowed_return_origin(return_origin)
        payload["return_origin"] = origin if origin.present?

        message_verifier.generate(payload, expires_in: STATE_TTL)
      end

      def verify_state!(state)
        verify_state_data!(state)["uid"]
      end

      def verify_state_data!(state)
        raise Error, "OAuth state is blank" if state.to_s.strip.blank?

        data = message_verifier.verify(state.to_s)
        unless data.is_a?(Hash) && data["purpose"] == STATE_PURPOSE && data["uid"].present?
          raise Error, "Invalid OAuth state"
        end

        data
      rescue ActiveSupport::MessageVerifier::InvalidSignature, ActiveSupport::MessageEncryptor::InvalidMessage
        raise Error, "Invalid or expired OAuth state"
      end

      def authorization_url_for(user:, return_origin: nil)
        authorization_url(state: sign_state(user_id: user.id, return_origin: return_origin))
      end

      def allowed_return_origin(origin)
        value = origin.to_s.strip.sub(%r{/\z}, "")
        return "" if value.blank?

        HabitFrontendOrigins.cors_origins.include?(value) ? value : ""
      end

      def frontend_return_url(return_origin:, calendar_import:)
        origin = allowed_return_origin(return_origin).presence || default_frontend_origin
        "#{origin}/dashboard/daily?calendar_import=#{CGI.escape(calendar_import.to_s)}"
      end

      def default_frontend_origin
        configured = ENV["HABIT_FRONTEND_URL"].to_s.strip.sub(%r{/\z}, "")
        allowed = allowed_return_origin(configured)
        return allowed if allowed.present?

        HabitFrontendOrigins::CUSTOM_WEB_ORIGINS.first
      end

      # Exchange authorization code for access + refresh tokens (does not persist).
      def exchange_code!(code:)
        raise Error, missing_config_message unless configured?

        code = code.to_s.strip
        raise Error, "Authorization code is blank" if code.blank?

        normalize_token_payload!(
          post_form(
            TOKEN_URL,
            {
              code: code,
              client_id: client_id,
              client_secret: client_secret,
              redirect_uri: redirect_uri,
              grant_type: "authorization_code"
            }
          )
        )
      end

      # Refresh a short-lived access token from the stored refresh_token (does not persist).
      def refresh_access_token!(refresh_token:)
        raise Error, missing_config_message unless configured?

        refresh_token = refresh_token.to_s.strip
        raise Error, "Refresh token is blank" if refresh_token.blank?

        normalize_token_payload!(
          post_form(
            TOKEN_URL,
            {
              refresh_token: refresh_token,
              client_id: client_id,
              client_secret: client_secret,
              grant_type: "refresh_token"
            }
          )
        )
      end

      def revoke!(token:)
        token = token.to_s.strip
        raise Error, "Token is blank" if token.blank?

        post_form(REVOKE_URL, { token: token })
        true
      end

      # Write access_token / access_token_expires_at / refresh_token onto the connection row.
      def apply_tokens!(connection:, tokens:)
        raise Error, "connection is required" if connection.nil?
        raise Error, "tokens are required" if tokens.blank?

        attrs = {
          access_token: tokens.fetch(:access_token),
          access_token_expires_at: expires_at_from(tokens)
        }
        attrs[:refresh_token] = tokens[:refresh_token] if tokens[:refresh_token].present?

        connection.calendar_id = "primary" if connection.calendar_id.blank?
        connection.assign_attributes(attrs)
        connection.save!
        connection
      end

      # Code exchange + upsert google_calendar_connections for the Habit user.
      def exchange_and_store!(code:, user:)
        raise Error, "user is required" if user.nil?

        tokens = exchange_code!(code: code)
        if tokens[:refresh_token].blank?
          existing = user.google_calendar_connection&.refresh_token
          raise Error, "Google did not return a refresh_token (use prompt=consent / revoke prior grant)" if existing.blank?
        end

        connection = GoogleCalendarConnection.find_or_initialize_by(user_id: user.id)
        apply_tokens!(connection: connection, tokens: tokens)
      end

      # Refresh access token and update the connection row (keeps existing refresh_token).
      def refresh_and_store!(connection:)
        raise Error, "connection is required" if connection.nil?
        raise Error, "Connection has no refresh_token" if connection.refresh_token.blank?

        tokens = refresh_access_token!(refresh_token: connection.refresh_token)
        apply_tokens!(connection: connection, tokens: tokens)
      end

      # Return a usable access token for Calendar API v3 calls, refreshing when expired.
      def ensure_access_token!(connection:)
        raise Error, "connection is required" if connection.nil?

        if connection.access_token.present? && !connection.access_token_expired?
          return connection.access_token
        end

        refresh_and_store!(connection: connection).access_token
      end

      # Revoke Google tokens and clear secrets on the connection row.
      def revoke_and_clear!(connection:)
        raise Error, "connection is required" if connection.nil?

        token = connection.refresh_token.presence || connection.access_token.presence
        begin
          revoke!(token: token) if token.present?
        rescue ResponseError => e
          Rails.logger.warn("[GoogleCalendar::OauthClient] revoke failed: #{e.message}")
        end

        connection.update!(
          refresh_token: nil,
          access_token: nil,
          access_token_expires_at: nil,
          sync_token: nil,
          channel_id: nil,
          resource_id: nil,
          channel_expires_at: nil
        )
        connection
      end

      private

      def message_verifier
        Rails.application.message_verifier(STATE_PURPOSE)
      end

      def normalize_token_payload!(body)
        access = body["access_token"].to_s
        raise ResponseError, "Token response missing access_token" if access.blank?

        {
          access_token: access,
          refresh_token: body["refresh_token"].presence,
          expires_in: body["expires_in"].to_i,
          scope: body["scope"],
          token_type: body["token_type"]
        }
      end

      def expires_at_from(tokens)
        seconds = tokens[:expires_in].to_i
        seconds = DEFAULT_EXPIRES_IN if seconds <= 0
        Time.current + seconds.seconds
      end

      def post_form(url, params)
        uri = URI.parse(url)
        response = Net::HTTP.start(
          uri.host,
          uri.port,
          use_ssl: uri.scheme == "https",
          open_timeout: 10,
          read_timeout: 15
        ) do |http|
          request = Net::HTTP::Post.new(uri)
          request["Content-Type"] = "application/x-www-form-urlencoded"
          request.set_form_data(params)
          http.request(request)
        end

        parse_json_response!(response)
      rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH => e
        raise ResponseError, "Google OAuth request failed (#{e.message})"
      end

      def parse_json_response!(response)
        raw = response.body.to_s
        data =
          if raw.blank?
            {}
          else
            JSON.parse(raw)
          end

        code = response.code.to_i
        unless code.between?(200, 299)
          message = data["error_description"].presence || data["error"].presence || "HTTP #{code}"
          raise ResponseError, "Google OAuth error: #{message}"
        end

        data
      rescue JSON::ParserError
        raise ResponseError, "Google OAuth returned invalid JSON (HTTP #{response.code})"
      end
    end
  end
end
