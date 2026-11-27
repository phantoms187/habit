module Api
  module V1
    class ScheduleItemsController < ApplicationController
      def create
        item = find_or_create_day!.schedule_items.create!(schedule_item_params)
        render json: item.payload, status: :created
      end

      def update
        item = find_owned!(ScheduleItem)
        item.update!(schedule_item_params)
        render json: item.payload
      end

      def destroy
        find_owned!(ScheduleItem).destroy!
        head :no_content
      end

      private

      def schedule_item_params
        params.require(:schedule_item).permit(:title, :starts_at, :ends_at, :category, :category_color)
      end
    end
  end
end
