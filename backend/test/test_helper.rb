ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
require "rails/test_help"

module ClerkAuthTestHelper
  def stub_clerk_auth!(clerk_user_id: "user_test_clerk")
    @clerk_user = User.find_or_create_by!(clerk_user_id: clerk_user_id)
    previous = ClerkJwtVerifier.test_payload
    ClerkJwtVerifier.test_payload = { "sub" => clerk_user_id }
    yield
  ensure
    ClerkJwtVerifier.test_payload = previous
  end

  def auth_header
    { "Authorization" => "Bearer test-clerk-token" }
  end
end

module ActiveSupport
  class TestCase
    parallelize(workers: :number_of_processors)
    include ClerkAuthTestHelper
  end
end

class ActionDispatch::IntegrationTest
  include ClerkAuthTestHelper
end
