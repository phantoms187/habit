module GoogleCalendar
  # Path B: after Google Clerk sign-in, Habit may prompt once to import Calendar
  # via Habit's own OAuth client. Clerk is used only to confirm a Google account
  # is associated with the Habit user. Email-only users never start Calendar OAuth.
  class AutoConnectFromGoogleSignIn
    class Error < StandardError; end
    class NotGoogleUser < Error; end

    class << self
      def call(user:, clerk_payload: nil)
        new(user: user, clerk_payload: clerk_payload).status
      end
    end

    def initialize(user:, clerk_payload: nil)
      @user = user
      @clerk_payload = clerk_payload
    end

    def status
      return skipped_not_google unless google_account?

      connected = calendar_connected?
      prompt = !connected && @user.calendar_import_prompted_at.blank?

      {
        prompt: prompt,
        google_account: true,
        connected: connected,
        calendar_sync_wanted: @user.calendar_sync_wanted?,
        reason: prompt ? "first_google_setup" : (connected ? "already_connected" : "already_prompted")
      }
    end

    def record_decision!(accept:, return_origin: nil)
      raise NotGoogleUser, "Calendar import is only available when a Google account is associated with Habit" unless google_account?

      wanted = ActiveModel::Type::Boolean.new.cast(accept)
      first_decision = @user.calendar_import_prompted_at.blank?

      if first_decision
        @user.update!(
          calendar_import_prompted_at: Time.current,
          calendar_sync_wanted: wanted
        )
      end

      result = status.merge(authorize_url: nil)
      return result unless first_decision && wanted && !calendar_connected?

      raise Error, OauthClient.missing_config_message unless OauthClient.configured?

      result.merge(
        authorize_url: OauthClient.authorization_url_for(user: @user, return_origin: return_origin)
      )
    end

    def google_account?
      ClerkBackendClient.google_account_associated?(@user.clerk_user_id)
    end

    private

    def calendar_connected?
      @user.google_calendar_connection&.connected? || false
    end

    def skipped_not_google
      {
        prompt: false,
        google_account: false,
        connected: false,
        calendar_sync_wanted: false,
        reason: "skipped_not_google_user"
      }
    end
  end
end
