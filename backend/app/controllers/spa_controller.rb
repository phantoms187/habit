# Serves the Vite SPA from public/index.html for non-API routes.
class SpaController < ActionController::Base
  def index
    index_path = Rails.root.join("public/index.html")
    if index_path.exist?
      render file: index_path, layout: false, content_type: "text/html"
    else
      render plain: "Habit UI not built. Run the frontend production build.", status: :service_unavailable
    end
  end
end
