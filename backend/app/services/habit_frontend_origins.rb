# Browser origins that must be accepted for Habit custom-domain sign-in.
# Render ENV lists are unioned with these so a stale Vercel-only dashboard
# value cannot omit the live custom hosts.
class HabitFrontendOrigins
  LOCAL_DEFAULTS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
  ].freeze

  CUSTOM_WEB_ORIGINS = [
    "https://habit.dwdavis187.dev",
    "https://dwdavis187.dev"
  ].freeze

  class << self
    def cors_origins(env_value = ENV["FRONTEND_ORIGINS"])
      configured = split(env_value)
      configured = LOCAL_DEFAULTS if configured.empty?
      (configured + CUSTOM_WEB_ORIGINS).uniq
    end

    def authorized_parties(env_value = ENV["CLERK_AUTHORIZED_PARTIES"])
      configured = split(env_value)
      return [] if configured.empty?

      (configured + CUSTOM_WEB_ORIGINS).uniq
    end

    def split(env_value)
      env_value.to_s.split(",").map(&:strip).reject(&:empty?)
    end
  end
end
