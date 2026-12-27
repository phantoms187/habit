class ApplicationController < ActionController::API
  before_action :authenticate_clerk_user!

  rescue_from ActiveRecord::RecordNotFound, with: :not_found
  rescue_from ActiveRecord::RecordInvalid, with: :unprocessable
  rescue_from ActionController::ParameterMissing, with: :unprocessable
  rescue_from Date::Error, with: :bad_request

  private

  attr_reader :current_user

  def authenticate_clerk_user!
    unless ClerkJwtVerifier.configured?
      return render json: { error: ClerkJwtVerifier.missing_config_message },
                    status: :service_unavailable
    end

    token = bearer_token
    if token.blank?
      return render json: { error: "Sign in required" }, status: :unauthorized
    end

    payload = ClerkJwtVerifier.verify!(token)
    clerk_user_id = payload["sub"].to_s
    if clerk_user_id.blank?
      return render json: { error: "Invalid Clerk session token (missing sub)" }, status: :unauthorized
    end

    @current_user = User.find_or_create_by!(clerk_user_id: clerk_user_id) do |user|
      email = payload["email"].presence || payload.dig("email_addresses", 0)
      user.email = email if email.present?
    end
    DemoHabitSeeder.refresh_for_user!(@current_user)
  rescue ClerkJwtVerifier::Error => e
    status = e.message.include?("not configured") ? :service_unavailable : :unauthorized
    render json: { error: e.message }, status: status
  end

  def bearer_token
    header = request.headers["Authorization"].to_s
    return header.delete_prefix("Bearer ").strip if header.start_with?("Bearer ")

    nil
  end

  def not_found
    render json: { error: "Not found" }, status: :not_found
  end

  def unprocessable(exception)
    messages =
      if exception.respond_to?(:record) && exception.record
        exception.record.errors.full_messages
      else
        [ exception.message ]
      end

    render json: { error: messages }, status: :unprocessable_entity
  end

  def bad_request
    render json: { error: "Invalid date. Use YYYY-MM-DD." }, status: :bad_request
  end

  def find_or_create_day!
    current_user.days.find_or_create_by!(date: Date.iso8601(params.require(:date)))
  end

  def find_owned!(relation)
    relation.joins(:day).where(days: { user_id: current_user.id }).find(params[:id])
  end
end
