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
      skip_before_action :authenticate_clerk_user!, only: %i[callback notifications cron_pull]
      before_action :authenticate_cron_secret!, only: :cron_pull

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
        connection = current_user.google_calendar_connection
        render json: connection&.payload || {
          connected: false,
          calendar_id: nil,
          calendar_background_color: nil,
          last_pulled_at: nil,
          channel_expires_at: nil
        }
      end

      def destroy
        not_implemented!("Revoke Calendar tokens; re-link only via Google sign-in again")
      end

      def sync
        connection = current_user.google_calendar_connection
        unless connection&.connected?
          return render json: {
            ok: true,
            skipped: true,
            reason: "not_connected",
            connected: false
          }
        end

        full = stale_or_legacy_sync?(connection)
        result = GoogleCalendar::PullChanges.call(user: current_user, full: full)
        connection.reload
        render json: {
          ok: true,
          skipped: false,
          connected: true,
          full: full,
          result: result,
          last_pulled_at: connection.last_pulled_at&.iso8601
        }
      rescue GoogleCalendar::PullChanges::Error, GoogleCalendar::OauthClient::Error => e
        payload = {
          error: e.message,
          reconnect: reconnect_required?(e)
        }
        if payload[:reconnect] && GoogleCalendar::OauthClient.configured?
          payload[:authorize_url] = GoogleCalendar::OauthClient.authorization_url_for(user: current_user)
        end
        render json: payload, status: :unprocessable_entity
      end

      # Google Calendar push notification receiver (headers only).
      def notifications
        not_implemented!("Verify channel token and enqueue GoogleCalendarPollJob")
      end

      # Cron / scheduler entry (Vercel Cron forwarder or Render Cron curl).
      # Same intent as rake google_calendar:poll (all connected users) or
      # rake google_calendar:pull USER_ID=… when user_id is provided.
      # Auth: Authorization: Bearer <CRON_SECRET> or X-Cron-Secret header.
      def cron_pull
        dry_run = ActiveModel::Type::Boolean.new.cast(params[:dry_run])

        if (user_id = params[:user_id].presence)
          result = dry_run ? { status: :dry_run, user_id: user_id.to_i } : GoogleCalendarPollJob.perform_now(user_id)
          return render json: {
            ok: true,
            mode: "pull",
            user_id: user_id.to_i,
            dry_run: dry_run,
            result: result
          }
        end

        result = GoogleCalendarSchedulePollJob.perform_now(dry_run: dry_run, async: false)
        render json: {
          ok: true,
          mode: "poll",
          dry_run: dry_run,
          result: result
        }
      end

      private

      def stale_or_legacy_sync?(connection)
        token = connection.sync_token.to_s.strip
        return true if token.present? && !token.start_with?("{")
        return true if connection.last_pulled_at.blank?

        connection.last_pulled_at < 1.day.ago
      end

      def reconnect_required?(error)
        message = error.message.to_s.downcase
        message.include?("invalid_grant") || message.include?("bad request")
      end

      def authenticate_cron_secret!
        expected = ENV["CRON_SECRET"].to_s
        if expected.blank?
          return render json: {
            error: "CRON_SECRET is not configured on the API host"
          }, status: :service_unavailable
        end

        provided = cron_secret_from_request
        if provided.present? &&
            provided.bytesize == expected.bytesize &&
            ActiveSupport::SecurityUtils.secure_compare(provided, expected)
          return
        end

        render json: { error: "Unauthorized" }, status: :unauthorized
      end

      def cron_secret_from_request
        header = request.headers["Authorization"].to_s
        return header.delete_prefix("Bearer ").strip if header.start_with?("Bearer ")

        request.headers["X-Cron-Secret"].to_s.strip
      end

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
