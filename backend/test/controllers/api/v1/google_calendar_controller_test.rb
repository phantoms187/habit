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
        patched = false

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

          get "/api/v1/google_calendar/callback", params: { code: "auth-code", state: state }

          assert_response :success
          body = JSON.parse(response.body)
          assert_equal true, body["connected"]
          assert_equal "primary", body["calendar_id"]

          connection = @user.reload.google_calendar_connection
          assert_equal "ya29.callback", connection.access_token
          assert_equal "1//callback-refresh", connection.refresh_token
        ensure
          if patched
            singleton.alias_method :post_form, :__original_post_form
            singleton.remove_method :__original_post_form
          end
        end
      end

      test "callback returns bad_request when Google sends error" do
        get "/api/v1/google_calendar/callback",
            params: { error: "access_denied", error_description: "User denied" }

        assert_response :bad_request
        body = JSON.parse(response.body)
        assert_equal "access_denied", body["error"]
      end

      test "status remains not implemented" do
        stub_clerk_auth!(clerk_user_id: @user.clerk_user_id) do
          get "/api/v1/google_calendar/status", headers: auth_header
          assert_response :not_implemented
        end
      end
    end
  end
end
