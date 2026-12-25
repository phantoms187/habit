module Api
  module V1
    class DaysController < ApplicationController
      def show
        render json: find_day.payload
      end

      private

      def find_day
        current_user.days.find_or_create_by!(date: Date.iso8601(params[:date]))
      end
    end
  end
end
