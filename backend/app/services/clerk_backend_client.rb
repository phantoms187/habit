require "json"
require "net/http"
require "uri"

# Clerk Backend API helper for identity lookup only.
# Calendar grants stay on Habit's Google OAuth client (path B).
class ClerkBackendClient
  class Error < StandardError; end

  API_BASE = "https://api.clerk.com/v1".freeze
  CACHE_TTL = 5.minutes

  class << self
    # Test-only: clerk_user_id => true/false. Skips the live Clerk HTTP call.
    attr_accessor :test_google_accounts

    def configured?
      secret_key.present?
    end

    def secret_key
      ENV["CLERK_SECRET_KEY"].to_s.strip
    end

    def missing_config_message
      "Clerk Backend API is not configured. Set CLERK_SECRET_KEY on the API host."
    end

    def google_account_associated?(clerk_user_id)
      clerk_user_id = clerk_user_id.to_s.strip
      return false if clerk_user_id.blank?

      if Rails.env.test? && test_google_accounts.is_a?(Hash) && test_google_accounts.key?(clerk_user_id)
        return ActiveModel::Type::Boolean.new.cast(test_google_accounts[clerk_user_id])
      end

      return false unless configured?

      cache_key = "clerk/google_account/#{clerk_user_id}"
      Rails.cache.fetch(cache_key, expires_in: CACHE_TTL) do
        google_account_in_user?(fetch_user!(clerk_user_id))
      end
    rescue Error => e
      Rails.logger.warn("[ClerkBackendClient] Google account lookup failed: #{e.message}")
      false
    end

    def google_account_in_user?(payload)
      return false unless payload.is_a?(Hash)

      accounts = Array(payload["external_accounts"])
      accounts.any? { |account| google_provider?(account) }
    end

    def google_provider?(account)
      return false unless account.is_a?(Hash)

      account["provider"].to_s.downcase.include?("google")
    end

    private

    def fetch_user!(clerk_user_id)
      raise Error, missing_config_message unless configured?

      uri = URI.parse("#{API_BASE}/users/#{URI.encode_www_form_component(clerk_user_id)}")
      response = Net::HTTP.start(
        uri.host,
        uri.port,
        use_ssl: uri.scheme == "https",
        open_timeout: 5,
        read_timeout: 8
      ) do |http|
        request = Net::HTTP::Get.new(uri)
        request["Authorization"] = "Bearer #{secret_key}"
        request["Accept"] = "application/json"
        http.request(request)
      end

      unless response.is_a?(Net::HTTPSuccess)
        raise Error, "Clerk user lookup failed (HTTP #{response.code})"
      end

      JSON.parse(response.body)
    rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, JSON::ParserError => e
      raise Error, "Clerk user lookup failed (#{e.message})"
    end
  end
end
