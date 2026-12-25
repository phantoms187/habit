require "test_helper"

module Api
  module V1
    class GoogleCalendarControllerTest < ActionDispatch::IntegrationTest
      setup do
        @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
        @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
        @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
        ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
        ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
        ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
        @user = User.create!(clerk_user_id: "user_gcal_cb_#{SecureRandom.hex(4)}")
      end

      teardown do
        ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
        ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
        ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
      end

      test "callback exchanges code and stores tokens on google_calendar_connections" do
        state = GoogleCalendar::OauthClient.sign_state(user_id: @user.id)
        singleton = GoogleCalendar::OauthClient.singleton_class
        pull_singleton = GoogleCalendar::PullChanges.singleton_class
        patched = false
        pull_patched = false

        begin
          singleton.alias_method :__original_post_form, :post_form
          singleton.define_method(:post_form) do |_url, _params|
            {
              "access_token" => "ya29.callback",
              "refresh_token" => "1//callback-refresh",
              "expires_in" => 3600
            }
          end
          patched = true

          pull_singleton.alias_method :__original_call, :call
          pull_singleton.define_method(:call) { |**_| { created: 0, updated: 0, deleted: 0, skipped: 0 } }
          pull_patched = true

          get "/api/v1/google_calendar/callback",
              params: { code: "auth-code", state: state },
              headers: { "Accept" => "application/json" }

          assert_response :success
          body = JSON.parse(response.body)
          assert_equal true, body["connected"]
          assert_equal "primary", body["calendar_id"]

          connection = @user.reload.google_calendar_connection
          assert_equal "ya29.callback", connection.access_token
          assert_equal "1//callback-refresh", connection.refresh_token
          assert_equal true, @user.calendar_sync_wanted
        ensure
          if patched
            singleton.alias_method :post_form, :__original_post_form
            singleton.remove_method :__original_post_form
          end
          if pull_patched
            pull_singleton.alias_method :call, :__original_call
            pull_singleton.remove_method :__original_call
          end
        end
      end

      test "browser callback redirects back to Habit after Google consent" do
        state = GoogleCalendar::OauthClient.sign_state(
          user_id: @user.id,
          return_origin: "https://habit.dwdavis187.dev"
        )
        singleton = GoogleCalendar::OauthClient.singleton_class
        pull_singleton = GoogleCalendar::PullChanges.singleton_class
        patched = false
        pull_patched = false

        begin
          singleton.alias_method :__original_post_form, :post_form
          singleton.define_method(:post_form) do |_url, _params|
            {
              "access_token" => "ya29.browser",
              "refresh_token" => "1//browser-refresh",
              "expires_in" => 3600
            }
          end
          patched = true
          pull_singleton.alias_method :__original_call, :call
          pull_singleton.define_method(:call) { |**_| { created: 0 } }
          pull_patched = true

          get "/api/v1/google_calendar/callback",
              params: { code: "auth-code", state: state },
              headers: { "Accept" => "text/html" }

          assert_redirected_to "https://habit.dwdavis187.dev/dashboard/daily?calendar_import=connected"
        ensure
          if patched
            singleton.alias_method :post_form, :__original_post_form
            singleton.remove_method :__original_post_form
          end
          if pull_patched
            pull_singleton.alias_method :call, :__original_call
            pull_singleton.remove_method :__original_call
          end
        end
      end

      test "callback returns bad_request when Google sends error" do
        get "/api/v1/google_calendar/callback",
            params: { error: "access_denied", error_description: "User denied" },
            headers: { "Accept" => "application/json" }

        assert_response :bad_request
        body = JSON.parse(response.body)
        assert_equal "access_denied", body["error"]
      end

      test "status reports disconnected for a signed-in user" do
        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          get "/api/v1/google_calendar/status", headers: auth_header
          assert_response :success
          body = JSON.parse(response.body)
          assert_equal false, body["connected"]
        end
      end

      test "connect route is absent" do
        get "/api/v1/google_calendar/connect"
        assert_response :not_found
      end

      test "cron_pull requires CRON_SECRET configured" do
        previous = ENV["CRON_SECRET"]
        ENV.delete("CRON_SECRET")

        post "/api/v1/google_calendar/cron_pull"

        assert_response :service_unavailable
        assert_match(/CRON_SECRET/, JSON.parse(response.body)["error"])
      ensure
        ENV["CRON_SECRET"] = previous
      end

      test "cron_pull rejects missing or wrong secret" do
        previous = ENV["CRON_SECRET"]
        ENV["CRON_SECRET"] = "expected-cron-secret"

        post "/api/v1/google_calendar/cron_pull"
        assert_response :unauthorized

        post "/api/v1/google_calendar/cron_pull",
             headers: { "Authorization" => "Bearer wrong-secret" }
        assert_response :unauthorized
      ensure
        ENV["CRON_SECRET"] = previous
      end

      test "cron_pull polls all connected users with valid bearer secret" do
        previous = ENV["CRON_SECRET"]
        ENV["CRON_SECRET"] = "expected-cron-secret"
        @user.google_calendar_connection&.destroy
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//cron-refresh"
        )

        post "/api/v1/google_calendar/cron_pull",
             params: { dry_run: true },
             headers: { "Authorization" => "Bearer expected-cron-secret" }

        assert_response :success
        body = JSON.parse(response.body)
        assert_equal true, body["ok"]
        assert_equal "poll", body["mode"]
        assert_equal "dry_run", body.dig("result", "reason")
        assert_includes body.dig("result", "connected_user_ids"), @user.id
      ensure
        ENV["CRON_SECRET"] = previous
      end

      test "cron_pull pulls one user when user_id given" do
        previous = ENV["CRON_SECRET"]
        ENV["CRON_SECRET"] = "expected-cron-secret"

        get "/api/v1/google_calendar/cron_pull",
            params: { user_id: @user.id, dry_run: true },
            headers: { "X-Cron-Secret" => "expected-cron-secret" }

        assert_response :success
        body = JSON.parse(response.body)
        assert_equal true, body["ok"]
        assert_equal "pull", body["mode"]
        assert_equal @user.id, body["user_id"]
        assert_equal true, body["dry_run"]
      ensure
        ENV["CRON_SECRET"] = previous
      end
    end
  end
end
