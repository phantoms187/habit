module GoogleCalendar
  # OAuth helpers for Calendar tokens (sketch — not wired to Google yet).
  #
  # Product: tokens come from Google Clerk signup/sign-in auto-connect
  # (AutoConnectFromGoogleSignIn), not a Connect button. Optional silent
  # authorize→callback bootstrap still uses access_type=offline + prompt=consent.
  # Email users never enter this flow. See google-calendar-sync.md (repo root).
  class OauthClient
    class Error < StandardError; end
    class NotImplemented < Error; end

    SCOPE = "https://www.googleapis.com/auth/calendar.events".freeze
    AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth".freeze
    TOKEN_URL = "https://oauth2.googleapis.com/token".freeze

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

        # Production: URI.encode_www_form client_id, redirect_uri, SCOPE,
        # response_type=code, access_type=offline, prompt=consent, state: state
        raise NotImplemented, "OAuth authorize URL not implemented yet"
      end

      # Exchange authorization code for access + refresh tokens.
      def exchange_code!(code:)
        raise NotImplemented, "OAuth code exchange not implemented yet"
      end

      # Refresh a short-lived access token from the stored refresh_token.
      def refresh_access_token!(refresh_token:)
        raise NotImplemented, "OAuth token refresh not implemented yet"
      end

      def revoke!(token:)
        raise NotImplemented, "OAuth revoke not implemented yet"
      end
    end
  end
end
