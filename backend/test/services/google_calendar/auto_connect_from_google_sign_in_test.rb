require "test_helper"

module GoogleCalendar
  class AutoConnectFromGoogleSignInTest < ActiveSupport::TestCase
    setup do
      @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
      @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
      @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
      @prev_google_accounts = ClerkBackendClient.test_google_accounts
      @user = User.create!(clerk_user_id: "user_auto_#{SecureRandom.hex(4)}")
    end

    teardown do
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
      ClerkBackendClient.test_google_accounts = @prev_google_accounts
    end

    test "email-only users skip the Calendar prompt" do
      ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => false }

      result = AutoConnectFromGoogleSignIn.call(user: @user)

      assert_equal false, result[:prompt]
      assert_equal false, result[:google_account]
      assert_equal "skipped_not_google_user", result[:reason]
    end

    test "Google users are prompted only on first account setup" do
      ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => true }
      service = AutoConnectFromGoogleSignIn.new(user: @user)

      first = service.status
      assert_equal true, first[:prompt]
      assert_equal true, first[:google_account]

      decision = service.record_decision!(accept: false)
      assert_nil decision[:authorize_url]
      assert_equal false, decision[:prompt]

      later = AutoConnectFromGoogleSignIn.call(user: @user.reload)
      assert_equal false, later[:prompt]
      assert_equal "already_prompted", later[:reason]
    end

    test "accepting the first prompt returns a Habit Calendar authorize URL" do
      ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => true }

      result = AutoConnectFromGoogleSignIn.new(user: @user).record_decision!(
        accept: true,
        return_origin: "http://127.0.0.1:5173"
      )

      assert result[:authorize_url].start_with?(OauthClient::AUTH_URL)
      uri = URI.parse(result[:authorize_url])
      params = URI.decode_www_form(uri.query).to_h
      assert_equal OauthClient::SCOPE, params["scope"]
      assert_equal "offline", params["access_type"]
      assert_equal ENV["GOOGLE_OAUTH_REDIRECT_URI"], params["redirect_uri"]
      assert_equal true, @user.reload.calendar_sync_wanted
    end

    test "email-only users cannot start Calendar OAuth" do
      ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => false }

      error = assert_raises(AutoConnectFromGoogleSignIn::NotGoogleUser) do
        AutoConnectFromGoogleSignIn.new(user: @user).record_decision!(accept: true)
      end
      assert_match(/Google account/, error.message)
      assert_nil @user.reload.calendar_import_prompted_at
    end

    test "connected Google users are not prompted again" do
      ClerkBackendClient.test_google_accounts = { @user.clerk_user_id => true }
      GoogleCalendarConnection.create!(
        user: @user,
        calendar_id: "primary",
        refresh_token: "1//already-connected"
      )

      result = AutoConnectFromGoogleSignIn.call(user: @user)
      assert_equal false, result[:prompt]
      assert_equal true, result[:connected]
    end
  end
end
