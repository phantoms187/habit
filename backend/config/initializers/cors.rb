Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(*ENV.fetch(
      "FRONTEND_ORIGINS",
      "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",").map(&:strip).reject(&:empty?))

    resource "*",
      headers: :any,
      methods: %i[get post put patch delete options head],
      expose: %w[Authorization]
  end
end
