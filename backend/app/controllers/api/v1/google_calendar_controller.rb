module Api
  module V1
    # Google Calendar sync endpoints.
    #
    # Product: Calendar auto-connects on Google Clerk signup/sign-in only.
    # There is NO Connect button / GET …/connect for email users.
    # Callback is optional silent OAuth bootstrap after Google sign-in
    # (also usable for local Dave token setup via signed state).
    # See google-calendar-sync.md (repo root).
    class GoogleCalendarController < ApplicationController
      skip_before_action :authenticate_clerk_user!, only: %i[callback notifications]

      # Optional silent bootstrap after Google sign-in (signed state → user).
      # Not a user-facing "Connect" entry point.
      def callback
        if params[:error].present?
          return render json: {
            error: params[:error],
            detail: params[:error_description]
          }, status: :bad_request
        end

        user_id = GoogleCalendar::OauthClient.verify_state!(params[:state])
        user = User.find(user_id)
        connection = GoogleCalendar::OauthClient.exchange_and_store!(
          code: params[:code],
          user: user
        )

        render json: {
          connected: connection.connected?,
          calendar_id: connection.calendar_id,
          access_token_expires_at: connection.access_token_expires_at&.iso8601
        }
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Unknown user for OAuth state" }, status: :not_found
      rescue GoogleCalendar::OauthClient::Error => e
        render json: { error: e.message }, status: :unprocessable_entity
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
