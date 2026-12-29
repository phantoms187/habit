module Api
  module V1
    class WeeksController < ApplicationController
      def show
        render json: Week.find_or_create_for!(current_user, params[:week_start]).payload
      end
    end
  end
end
