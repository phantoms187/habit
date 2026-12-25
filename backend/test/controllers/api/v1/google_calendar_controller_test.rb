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

      test "status reports connected when a refresh token is stored" do
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//status-refresh",
          last_pulled_at: Time.utc(2026, 11, 28, 9, 51, 49)
        )

        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          get "/api/v1/google_calendar/status", headers: auth_header
          assert_response :success
          body = JSON.parse(response.body)
          assert_equal true, body["connected"]
          assert_equal "primary", body["calendar_id"]
        end
      end

      test "sync skips when the signed-in user has no Calendar connection" do
        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          post "/api/v1/google_calendar/sync", headers: auth_header
          assert_response :success
          body = JSON.parse(response.body)
          assert_equal true, body["ok"]
          assert_equal true, body["skipped"]
          assert_equal "not_connected", body["reason"]
        end
      end

      test "sync full-pulls a connected user whose last pull is stale" do
        connection = GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//sync-refresh",
          sync_token: "legacy-plain-token",
          last_pulled_at: Time.utc(2026, 11, 28, 9, 51, 49)
        )
        captured = {}
        singleton = GoogleCalendar::PullChanges.singleton_class
        singleton.alias_method :__original_call, :call
        singleton.define_method(:call) do |user:, dry_run: false, full: false|
          captured[:user_id] = user.id
          captured[:full] = full
          connection.update!(last_pulled_at: Time.current, sync_token: JSON.generate("primary" => "fresh"))
          { status: :ok, created: 2, updated: 0, deleted: 0, skipped: 0 }
        end

        begin
          stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
            post "/api/v1/google_calendar/sync", headers: auth_header
            assert_response :success
            body = JSON.parse(response.body)
            assert_equal true, body["ok"]
            assert_equal false, body["skipped"]
            assert_equal true, body["full"]
            assert_equal 2, body.dig("result", "created")
          end
        ensure
          singleton.alias_method :call, :__original_call
          singleton.remove_method :__original_call
        end

        assert_equal @user.id, captured[:user_id]
        assert_equal true, captured[:full]
      end

      test "sync treats insufficient Calendar scopes as reconnect" do
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//sync-refresh",
          last_pulled_at: Time.current
        )
        singleton = GoogleCalendar::PullChanges.singleton_class
        singleton.alias_method :__original_call, :call
        singleton.define_method(:call) do |**_|
          raise GoogleCalendar::PullChanges::ApiError, "Google Calendar error: Request had insufficient authentication scopes. (403)"
        end

        begin
          stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
            post "/api/v1/google_calendar/sync", headers: auth_header
            assert_response :unprocessable_entity
            body = JSON.parse(response.body)
            assert_match(/insufficient authentication scopes/, body["error"])
            assert_equal true, body["reconnect"]
            assert_match(%r{\Ahttps://accounts\.google\.com/o/oauth2/v2/auth\?}, body["authorize_url"])
            uri = URI.parse(body["authorize_url"])
            params = URI.decode_www_form(uri.query).to_h
            assert_includes params["scope"], "https://www.googleapis.com/auth/calendar.events"
            assert_includes params["scope"], "https://www.googleapis.com/auth/calendar.calendarlist.readonly"
            assert_equal "true", params["include_granted_scopes"]
            refute_match(/1\/\/sync-refresh/, body["authorize_url"].to_s)
          end
        ensure
          singleton.alias_method :call, :__original_call
          singleton.remove_method :__original_call
        end
      end

      test "sync surfaces Google OAuth refresh failures" do
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//sync-refresh",
          last_pulled_at: Time.current
        )
        singleton = GoogleCalendar::PullChanges.singleton_class
        singleton.alias_method :__original_call, :call
        singleton.define_method(:call) do |**_|
          raise GoogleCalendar::OauthClient::ResponseError, "Google OAuth error: Bad Request"
        end

        begin
          stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
            post "/api/v1/google_calendar/sync", headers: auth_header
            assert_response :unprocessable_entity
            body = JSON.parse(response.body)
            assert_match(/Bad Request/, body["error"])
            assert_equal true, body["reconnect"]
            assert_match(%r{\Ahttps://accounts\.google\.com/o/oauth2/v2/auth\?}, body["authorize_url"])
            refute_match(/1\/\/sync-refresh/, body["authorize_url"].to_s)
          end
        ensure
          singleton.alias_method :call, :__original_call
          singleton.remove_method :__original_call
        end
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
