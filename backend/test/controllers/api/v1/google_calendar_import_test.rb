require "test_helper"

module Api
  module V1
    class GoogleCalendarImportTest < ActionDispatch::IntegrationTest
      setup do
        @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
        @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
        @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
        ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
        ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
        ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
        @prev_google_accounts = ClerkBackendClient.test_google_accounts
        @user = User.create!(clerk_user_id: "user_gcal_import_#{SecureRandom.hex(4)}")
      end

      teardown do
        ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
        ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
        ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
        ClerkBackendClient.test_google_accounts = @prev_google_accounts
      end

      test "email-only users never see the import prompt or receive an authorize URL" do
        ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => false }

        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          get "/api/v1/google_calendar/import", headers: auth_header
          assert_response :success
          body = JSON.parse(response.body)
          assert_equal false, body["prompt"]
          assert_equal false, body["google_account"]

          post "/api/v1/google_calendar/import",
               params: { accept: true },
               headers: auth_header,
               as: :json
          assert_response :forbidden
          decision = JSON.parse(response.body)
          assert_nil decision["authorize_url"]
          assert_equal false, decision["google_account"]
        end
      end

      test "Google users are prompted once and then sync without another prompt" do
        ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => true }

        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          get "/api/v1/google_calendar/import", headers: auth_header
          assert_response :success
          assert_equal true, JSON.parse(response.body)["prompt"]

          post "/api/v1/google_calendar/import",
               params: { accept: true },
               headers: auth_header.merge("Origin" => "http://127.0.0.1:5173"),
               as: :json
          assert_response :success
          decision = JSON.parse(response.body)
          assert decision["authorize_url"].present?
          refute_match(%r{/google_calendar/connect}, decision["authorize_url"])

          get "/api/v1/google_calendar/import", headers: auth_header
          assert_response :success
          later = JSON.parse(response.body)
          assert_equal false, later["prompt"]
        end
      end

      test "sync skips users who have not connected Calendar" do
        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          post "/api/v1/google_calendar/sync", headers: auth_header
          assert_response :success
          body = JSON.parse(response.body)
          assert_equal true, body["skipped"]
          assert_equal "not_connected", body["reason"]
        end
      end

      test "sync pulls immediately for a connected user who wants Calendar" do
        @user.update!(calendar_sync_wanted: true)
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//manual-refresh"
        )
        pull_connected_user!
      end

      test "sync pulls for an existing connected user even if calendar_sync_wanted is false" do
        @user.update!(calendar_sync_wanted: false)
        GoogleCalendarConnection.create!(
          user: @user,
          calendar_id: "primary",
          refresh_token: "1//legacy-refresh",
          last_pulled_at: Time.utc(2026, 11, 28, 9, 51, 49)
        )
        pull_connected_user!
      end

      def pull_connected_user!
        pull_singleton = GoogleCalendar::PullChanges.singleton_class
        pull_patched = false

        begin
          pull_singleton.alias_method :__original_call, :call
          pull_singleton.define_method(:call) { |**_| { created: 1, updated: 0, deleted: 0, skipped: 0 } }
          pull_patched = true

          stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
            post "/api/v1/google_calendar/sync", headers: auth_header
            assert_response :success
            body = JSON.parse(response.body)
            assert_equal true, body["ok"]
            assert_equal false, body["skipped"]
            assert_equal true, body["connected"]
            assert_equal 1, body.dig("result", "created")
          end
        ensure
          if pull_patched
            pull_singleton.alias_method :call, :__original_call
            pull_singleton.remove_method :__original_call
          end
        end
      end
    end
  end
end
