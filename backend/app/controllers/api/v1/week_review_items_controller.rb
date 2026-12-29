module Api
  module V1
    class WeekReviewItemsController < ApplicationController
      def create
        week = Week.find_or_create_for!(current_user, params.require(:week_start))
        item = week.week_review_items.create!(week_review_item_params)
        render json: item.payload, status: :created
      end

      def destroy
        WeekReviewItem.joins(:week).where(weeks: { user_id: current_user.id }).find(params[:id]).destroy!
        head :no_content
      end

      private

      def week_review_item_params
        params.require(:week_review_item).permit(:title, :kind)
      end
    end
  end
end
