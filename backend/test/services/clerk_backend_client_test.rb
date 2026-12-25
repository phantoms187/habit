require "test_helper"

class ClerkBackendClientTest < ActiveSupport::TestCase
  test "google_account_in_user? detects oauth_google external accounts" do
    payload = {
      "external_accounts" => [
        { "provider" => "oauth_google", "email_address" => "hidden@example.com" }
      ]
    }

    assert ClerkBackendClient.google_account_in_user?(payload)
  end

  test "google_account_in_user? is false for email-only users" do
    payload = { "external_accounts" => [] }

    refute ClerkBackendClient.google_account_in_user?(payload)
  end

  test "google_account_associated? uses the test stub without calling Clerk" do
    previous = ClerkBackendClient.test_google_accounts
    ClerkBackendClient.test_google_accounts = { "user_google" => true, "user_email" => false }

    assert ClerkBackendClient.google_account_associated?("user_google")
    refute ClerkBackendClient.google_account_associated?("user_email")
  ensure
    ClerkBackendClient.test_google_accounts = previous
  end
end
