module GoogleCalendar
  # After Clerk Google signup/sign-in, auto-link that user's Calendar (sketch).
  #
  # Product rules (see google-calendar-sync.md):
  # - Google social users → upsert GoogleCalendarConnection (per-user OAuth).
  # - Email/password users → no-op; never start a Connect / manual OAuth UI.
  # - No Connect button anywhere in the SPA.
  class AutoConnectFromGoogleSignIn
    class Error < StandardError; end
    class NotImplemented < Error; end

    class << self
      def call(user:, clerk_payload: nil)
        new(user: user, clerk_payload: clerk_payload).call
      end
    end

    def initialize(user:, clerk_payload: nil)
      @user = user
      @clerk_payload = clerk_payload
    end

    def call
      return :skipped_not_google_user unless google_sign_in?

      # Production outline:
      # 1. Confirm Clerk external account provider == google
      # 2. Fetch Google OAuth tokens (Clerk Backend API additional scopes)
      #    or complete silent authorize→callback bootstrap (not a Connect button)
      # 3. Upsert GoogleCalendarConnection for @user (refresh_token, calendar_id)
      raise NotImplemented, "Google sign-in Calendar auto-connect not implemented yet"
    end

    private

    def google_sign_in?
      # Stub heuristic — production: Clerk user external_accounts / OAuth provider.
      return true if @clerk_payload.is_a?(Hash) &&
        @clerk_payload.values_at("provider", "oauth_provider", "primary_oauth_provider")
                      .compact.map { |v| v.to_s.downcase }.any? { |v| v.include?("google") }

      false
    end
  end
end
