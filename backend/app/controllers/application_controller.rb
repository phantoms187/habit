class ApplicationController < ActionController::API
  rescue_from ActiveRecord::RecordNotFound, with: :not_found
  rescue_from ActiveRecord::RecordInvalid, with: :unprocessable
  rescue_from ActionController::ParameterMissing, with: :unprocessable
  rescue_from Date::Error, with: :bad_request

  private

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
    Day.find_or_create_by!(date: Date.iso8601(params.require(:date)))
  end
end
