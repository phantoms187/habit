module Api
  module V1
    class ReusableEventsController < ApplicationController
      def index
        render json: current_user.reusable_events.ordered.map(&:payload)
      end

      def show
        render json: owned_event.payload
      end

      def create
        event = current_user.reusable_events.create!(event_params)
        render json: event.payload, status: :created
      end

      def update
        event = owned_event
        event.update!(event_params)
        render json: event.payload
      end

      def destroy
        owned_event.destroy!
        head :no_content
      end

      private

      def owned_event
        current_user.reusable_events.find(params[:id])
      end

      def event_params
        attrs = params.require(:reusable_event).permit(:title, :category, :category_color, :daily_task)
        attrs[:title] = attrs[:title].to_s.strip if attrs.key?(:title)
        attrs
      end
    end
  end
end
