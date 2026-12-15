require "json"
require "net/http"
require "uri"

# Verifies Clerk session JWTs against the instance JWKS (Frontend API issuer).
class ClerkJwtVerifier
  class Error < StandardError; end

  JWKS_CACHE_KEY = "clerk/jwks".freeze
  JWKS_CACHE_TTL = 1.hour

  class << self
    # Test-only override so integration tests can skip real JWKS.
    attr_accessor :test_payload

    def configured?
      return true if Rails.env.test? && test_payload.present?

      issuer.present?
    end

    def issuer
      ENV["CLERK_ISSUER"].to_s.strip.sub(%r{/\z}, "")
    end

    def jwks_url
      custom = ENV["CLERK_JWKS_URL"].to_s.strip
      return custom if custom.present?

      return "" if issuer.blank?

      "#{issuer}/.well-known/jwks.json"
    end

    def authorized_parties
      ENV.fetch("CLERK_AUTHORIZED_PARTIES", "").split(",").map(&:strip).reject(&:empty?)
    end

    def missing_config_message
      "Clerk auth is not configured. Set CLERK_ISSUER " \
        "(and optionally CLERK_JWKS_URL / CLERK_AUTHORIZED_PARTIES) on the API host."
    end

    def verify!(token)
      raise Error, missing_config_message unless configured?
      raise Error, "Missing Bearer token" if token.blank?
      return test_payload if Rails.env.test? && test_payload.present?

      payload = decode_and_verify(token)
      validate_authorized_party!(payload)
      payload
    rescue JWT::DecodeError => e
      raise Error, "Invalid Clerk session token (#{e.message})"
    end

    private

    def decode_and_verify(token)
      unverified_header = JWT.decode(token, nil, false).last
      kid = unverified_header["kid"]
      jwk = find_jwk(kid)
      unless jwk
        raise Error,
              "No matching JWKS key for kid=#{kid.inspect} " \
              "(CLERK_ISSUER=#{issuer.inspect}). " \
              "Issuer must match the Clerk instance in VITE_CLERK_PUBLISHABLE_KEY."
      end

      payload, = JWT.decode(
        token,
        jwk.public_key,
        true,
        {
          algorithms: [ "RS256" ],
          iss: issuer,
          verify_iss: true,
          verify_expiration: true
        }
      )
      payload
    end

    def find_jwk(kid)
      set = jwk_set
      key = set.find { |jwk| jwk.kid == kid }
      return key if key

      # Kid miss — refresh once in case keys rotated.
      clear_jwks_cache!
      jwk_set.find { |jwk| jwk.kid == kid }
    end

    def jwk_set
      data = Rails.cache.fetch(JWKS_CACHE_KEY, expires_in: JWKS_CACHE_TTL) { fetch_jwks_json }
      JWT::JWK::Set.new(data)
    end

    def clear_jwks_cache!
      Rails.cache.delete(JWKS_CACHE_KEY)
    end

    def fetch_jwks_json
      url = jwks_url
      raise Error, "CLERK_JWKS_URL / CLERK_ISSUER is blank" if url.blank?

      uri = URI.parse(url)
      response = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https", open_timeout: 5, read_timeout: 5) do |http|
        http.request(Net::HTTP::Get.new(uri))
      end

      unless response.is_a?(Net::HTTPSuccess)
        raise Error, "Failed to fetch Clerk JWKS (HTTP #{response.code})"
      end

      JSON.parse(response.body)
    rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, JSON::ParserError => e
      raise Error, "Failed to fetch Clerk JWKS (#{e.message})"
    end

    def validate_authorized_party!(payload)
      parties = authorized_parties
      return if parties.empty?

      azp = payload["azp"]
      return if azp.blank? # Clerk may omit azp when Origin was empty
      return if parties.include?(azp)

      raise Error, "Unauthorized party"
    end
  end
end
