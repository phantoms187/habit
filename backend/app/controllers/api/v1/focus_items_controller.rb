module Api
  module V1
    class FocusItemsController < ApplicationController
      def create
        item = find_or_create_day!.focus_items.create!(focus_item_params)
        render json: item.payload, status: :created
      end

      def destroy
        FocusItem.find(params[:id]).destroy!
        head :no_content
      end

      private

      def focus_item_params
        params.require(:focus_item).permit(:title, :kind)
      end
    end
  end
end
