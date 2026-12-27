module Api
  module V1
    class ScheduleItemsController < ApplicationController
      def create
        item = find_or_create_day!.schedule_items.create!(schedule_item_params)
        enqueue_google_push!(item, :create)
        render json: item.payload, status: :created
      end

      def update
        item = find_owned!(ScheduleItem)
        item.update!(schedule_item_params)
        enqueue_google_push!(item, :update)
        render json: item.payload
      end

      def destroy
        item = find_owned!(ScheduleItem)
        # Push delete while the row (and google_event_id) still exist.
        begin
          GoogleCalendar::PushHabitEvent.call(
            user: current_user,
            schedule_item: item,
            action: :destroy
          )
        rescue GoogleCalendar::PushHabitEvent::Error, GoogleCalendar::OauthClient::Error => e
          Rails.logger.warn("[ScheduleItems#destroy] Google push failed: #{e.message}")
        end
        item.destroy!
        head :no_content
      end

      private

      def schedule_item_params
        params.require(:schedule_item).permit(:title, :starts_at, :ends_at, :category, :category_color, :daily_task)
      end

      def enqueue_google_push!(item, action)
        return if item.daily_task?
        return unless current_user.google_calendar_connection&.connected?

        GoogleCalendarPushJob.perform_later(current_user.id, item.id, action.to_s)
      end
    end
  end
end
