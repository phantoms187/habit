module Api
  module V1
    # Google Calendar sync endpoints (sketch → 501 until implemented).
    #
    # Product: Calendar auto-connects on Google Clerk signup/sign-in only.
    # There is NO Connect button / GET …/connect for email users.
    # Callback is optional silent OAuth bootstrap after Google sign-in.
    # See google-calendar-sync.md (repo root).
    class GoogleCalendarController < ApplicationController
      skip_before_action :authenticate_clerk_user!, only: %i[callback notifications]

      # Optional silent bootstrap after Google sign-in (signed state → user).
      # Not a user-facing "Connect" entry point.
      def callback
        not_implemented!("Exchange OAuth code after Google sign-in; persist per-user connection")
      end

      def status
        not_implemented!("Return Calendar link status (Google users only; email → not connected)")
      end

      def destroy
        not_implemented!("Revoke Calendar tokens; re-link only via Google sign-in again")
      end

      def sync
        not_implemented!("Enqueue GoogleCalendarPollJob for current_user if auto-connected")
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
          design: "google-calendar-sync.md"
        }, status: :not_implemented
      end
    end
  end
end
