Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "days/:date", to: "days#show"
      get "weeks/:week_start", to: "weeks#show"
      resources :week_review_items, only: %i[create destroy]

      resources :todos, only: %i[create update destroy]
      resources :schedule_items, only: %i[create update destroy]
      resources :reusable_events, only: %i[index show create update destroy]
      resources :notes, only: %i[create update destroy]
      resources :focus_items, only: %i[create destroy]
      resources :recordings, only: %i[index show create update destroy] do
        member { get :audio }
      end
      resources :days_until_entries, only: %i[index show create update destroy]
      resources :dogs, only: %i[index show create update destroy]
      resources :times_this_month_entries, only: %i[index show create update destroy]
      resources :journal_entries, only: %i[index create update]
      resources :journal_notes, only: %i[index create destroy]
      resources :journal_month_notes, only: %i[index create destroy]

      # Google Calendar sync — path B first-time import prompt for Google accounts.
      # No Connect route/button. Email-only users never start Calendar OAuth.
      # Design: google-calendar-sync.md (repo root)
      scope :google_calendar, controller: :google_calendar do
        get :callback
        get :import
        post :import, action: :decide_import
        get :status
        delete :connection, action: :destroy
        post :sync
        post :notifications
        # Scheduler: Vercel Cron → serverless forwarder, or Render Cron curl/rake.
        # Auth: CRON_SECRET (Bearer or X-Cron-Secret). No Clerk.
        post :cron_pull
        get :cron_pull # Vercel Cron invokes GET by default
      end
    end
  end

  # Vite SPA (same-origin with /api/v1). Static files in public/ are served first.
  root "spa#index"
  get "*path", to: "spa#index", constraints: ->(req) {
    !req.path.start_with?("/api", "/up", "/rails")
  }
end
