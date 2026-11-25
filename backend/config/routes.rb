Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "days/:date", to: "days#show"
      patch "days/:date", to: "days#update"

      resources :todos, only: %i[create update destroy]
      resources :schedule_items, only: %i[create update destroy]
      resources :notes, only: %i[create update destroy]
      resources :focus_items, only: %i[create destroy]
    end
  end

  # Vite SPA (same-origin with /api/v1). Static files in public/ are served first.
  root "spa#index"
  get "*path", to: "spa#index", constraints: ->(req) {
    !req.path.start_with?("/api", "/up", "/rails")
  }
end
