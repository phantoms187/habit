module Api
  module V1
    class DaysController < ApplicationController
      def show
        day = Day.find_or_create_by!(date: Date.iso8601(params[:date]))
        render json: day.payload
      end
    end
  end
end
