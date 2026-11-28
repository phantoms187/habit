module Api
  module V1
    # Google Calendar OAuth + sync endpoints (sketch → 501 until implemented).
    #
    # Callback and notifications intentionally skip Clerk Bearer auth; see
    # skip_before_action and docs/design/google-calendar-sync.md.
    class GoogleCalendarController < ApplicationController
      skip_before_action :authenticate_clerk_user!, only: %i[callback notifications]

      def connect
        not_implemented!("Start Google OAuth (access_type=offline, prompt=consent)")
      end

      def callback
        not_implemented!("Exchange OAuth code for refresh_token and persist connection")
      end

      def status
        not_implemented!("Return connection payload for current_user")
      end

      def destroy
        not_implemented!("Disconnect + revoke Google refresh token")
      end

      def sync
        not_implemented!("Enqueue GoogleCalendarPollJob for current_user")
      end

      # Google Calendar push notification receiver (headers only).
      def notifications
        not_implemented!("Verify channel token and enqueue GoogleCalendarPollJob")
      end

      private

      def not_implemented!(detail)
        render json: {
          error: "Not implemented",
          detail: detail,
          design: "docs/design/google-calendar-sync.md"
        }, status: :not_implemented
      end
    end
  end
end
