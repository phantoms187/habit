ENV["BUNDLE_GEMFILE"] ||= File.expand_path("../Gemfile", __dir__)

# Load gitignored backend/.env for local development/test when present.
# Production (Render) sets ENV directly — never load a .env file there.
# Existing ENV wins so shell exports and CI secrets are not overridden.
rails_env = ENV["RAILS_ENV"] || ENV["RACK_ENV"] || "development"
unless rails_env == "production"
  env_path = File.expand_path("../.env", __dir__)
  if File.exist?(env_path)
    File.foreach(env_path) do |raw|
      line = raw.strip
      next if line.empty? || line.start_with?("#")
      key, value = line.split("=", 2)
      next if key.nil? || value.nil?
      key = key.strip
      next if key.empty? || ENV.key?(key)
      value = value.strip
      if (value.start_with?('"') && value.end_with?('"')) ||
          (value.start_with?("'") && value.end_with?("'"))
        value = value[1..-2]
      end
      ENV[key] = value
    end
  end
end

require "bundler/setup" # Set up gems listed in the Gemfile.
require "bootsnap/setup" # Speed up boot time by caching expensive operations.
