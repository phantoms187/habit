module Api
  module V1
    class DaysController < ApplicationController
      def show
        render json: find_day.payload
      end

      def update
        day = find_day
        day.update!(day_params)
        render json: day.payload
      end

      private

      def find_day
        day = current_user.days.find_or_create_by!(date: Date.iso8601(params[:date]))
        day.ensure_default_bounds!
        day
      end

      def day_params
        params.require(:day).permit(:wake_at, :bed_at)
      end
    end
  end
end
