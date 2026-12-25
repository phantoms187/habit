require "test_helper"

module GoogleCalendar
  class OauthClientTest < ActiveSupport::TestCase
    setup do
      @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
      @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
      @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
    end

    teardown do
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
    end

    test "configured? requires all three env vars" do
      assert OauthClient.configured?

      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = " "
      refute OauthClient.configured?
    end

    test "authorization_url includes offline consent and calendar.events scope" do
      url = OauthClient.authorization_url(state: "signed-state")
      uri = URI.parse(url)
      params = URI.decode_www_form(uri.query).to_h

      assert_equal "https://accounts.google.com/o/oauth2/v2/auth", "#{uri.scheme}://#{uri.host}#{uri.path}"
      assert_equal ENV["GOOGLE_OAUTH_CLIENT_ID"], params["client_id"]
      assert_equal ENV["GOOGLE_OAUTH_REDIRECT_URI"], params["redirect_uri"]
      assert_equal "code", params["response_type"]
      assert_equal OauthClient::SCOPE, params["scope"]
      assert_includes params["scope"], "https://www.googleapis.com/auth/calendar.events"
      assert_includes params["scope"], "https://www.googleapis.com/auth/calendar.calendarlist.readonly"
      assert_equal "offline", params["access_type"]
      assert_equal "consent", params["prompt"]
      assert_equal "true", params["include_granted_scopes"]
      assert_equal "signed-state", params["state"]
    end

    test "sign_state and verify_state round-trip user id" do
      state = OauthClient.sign_state(user_id: 42)
      assert_equal "42", OauthClient.verify_state!(state)
    end

    test "verify_state! rejects tampered state" do
      assert_raises(OauthClient::Error) { OauthClient.verify_state!("not-a-valid-state") }
    end

    test "exchange_code! posts authorization_code grant and returns tokens" do
      with_fake_post_form(
        {
          "access_token" => "ya29.access",
          "refresh_token" => "1//refresh",
          "expires_in" => 3600,
          "token_type" => "Bearer",
          "scope" => OauthClient::SCOPE
        }
      ) do |captured|
        tokens = OauthClient.exchange_code!(code: "auth-code-123")

        assert_equal "ya29.access", tokens[:access_token]
        assert_equal "1//refresh", tokens[:refresh_token]
        assert_equal 3600, tokens[:expires_in]
        assert_equal OauthClient::TOKEN_URL, captured[:url]
        assert_equal "authorization_code", captured[:params][:grant_type]
        assert_equal "auth-code-123", captured[:params][:code]
        assert_equal ENV["GOOGLE_OAUTH_CLIENT_ID"], captured[:params][:client_id]
        assert_equal ENV["GOOGLE_OAUTH_CLIENT_SECRET"], captured[:params][:client_secret]
        assert_equal ENV["GOOGLE_OAUTH_REDIRECT_URI"], captured[:params][:redirect_uri]
      end
    end

    test "refresh_access_token! posts refresh_token grant" do
      with_fake_post_form(
        {
          "access_token" => "ya29.new",
          "expires_in" => 3300,
          "token_type" => "Bearer"
        }
      ) do |captured|
        tokens = OauthClient.refresh_access_token!(refresh_token: "1//refresh")

        assert_equal "ya29.new", tokens[:access_token]
        assert_nil tokens[:refresh_token]
        assert_equal OauthClient::TOKEN_URL, captured[:url]
        assert_equal "refresh_token", captured[:params][:grant_type]
        assert_equal "1//refresh", captured[:params][:refresh_token]
      end
    end

    test "exchange_code! raises ResponseError on Google error payload" do
      with_fake_post_form(OauthClient::ResponseError.new("Google OAuth error: Bad code")) do
        error = assert_raises(OauthClient::ResponseError) do
          OauthClient.exchange_code!(code: "expired")
        end
        assert_match(/Bad code/, error.message)
      end
    end

    test "exchange_and_store! upserts google_calendar_connections tokens" do
      user = User.create!(clerk_user_id: "user_oauth_store_#{SecureRandom.hex(4)}")

      with_fake_post_form(
        {
          "access_token" => "ya29.stored",
          "refresh_token" => "1//stored-refresh",
          "expires_in" => 3600
        }
      ) do
        connection = OauthClient.exchange_and_store!(code: "fresh-code", user: user)

        assert connection.persisted?
        assert_equal user.id, connection.user_id
        assert_equal "ya29.stored", connection.access_token
        assert_equal "1//stored-refresh", connection.refresh_token
        assert_equal "primary", connection.calendar_id
        assert_operator connection.access_token_expires_at, :>, Time.current
        assert connection.connected?
      end
    end

    test "refresh_and_store! updates access token and keeps refresh token" do
      user = User.create!(clerk_user_id: "user_oauth_refresh_#{SecureRandom.hex(4)}")
      connection = GoogleCalendarConnection.create!(
        user: user,
        refresh_token: "1//keep-me",
        access_token: "ya29.old",
        access_token_expires_at: 1.hour.ago
      )

      with_fake_post_form(
        {
          "access_token" => "ya29.refreshed",
          "expires_in" => 3600
        }
      ) do
        OauthClient.refresh_and_store!(connection: connection)
        connection.reload

        assert_equal "ya29.refreshed", connection.access_token
        assert_equal "1//keep-me", connection.refresh_token
        assert_operator connection.access_token_expires_at, :>, Time.current
      end
    end

    test "ensure_access_token! returns cached token when not expired" do
      user = User.create!(clerk_user_id: "user_oauth_ensure_#{SecureRandom.hex(4)}")
      connection = GoogleCalendarConnection.create!(
        user: user,
        refresh_token: "1//refresh",
        access_token: "ya29.cached",
        access_token_expires_at: 30.minutes.from_now
      )

      assert_equal "ya29.cached", OauthClient.ensure_access_token!(connection: connection)
    end

    test "revoke! posts token to revoke endpoint" do
      with_fake_post_form({}) do |captured|
        assert OauthClient.revoke!(token: "1//to-revoke")
        assert_equal OauthClient::REVOKE_URL, captured[:url]
        assert_equal "1//to-revoke", captured[:params][:token]
      end
    end

    private

    def with_fake_post_form(result)
      singleton = OauthClient.singleton_class
      captured = {}
      singleton.alias_method :__original_post_form, :post_form
      singleton.define_method(:post_form) do |url, params|
        captured[:url] = url
        captured[:params] = params
        raise result if result.is_a?(Exception)

        result
      end

      yield captured
    ensure
      singleton.alias_method :post_form, :__original_post_form
      singleton.remove_method :__original_post_form
    end
  end
end
