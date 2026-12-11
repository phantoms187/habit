module Api
  module V1
    class TimesThisMonthEntriesController < ApplicationController
      def index
        reset_month_if_needed!
        render json: current_user.times_this_month_entries.ordered.map(&:payload)
      end

      def show
        entry = owned_entry
        reset_month_if_needed!
        render json: entry.reload.payload
      end

      def create
        reset_month_if_needed!
        entry = current_user.times_this_month_entries.create!(create_params)
        render json: entry.payload, status: :created
      end

      def update
        entry = owned_entry
        reset_month_if_needed!
        entry.reload
        entry.update!(update_params)
        render json: entry.payload
      end

      def destroy
        owned_entry.destroy!
        head :no_content
      end

      private

      def owned_entry
        current_user.times_this_month_entries.find(params[:id])
      end

      def requested_month
        raw = params[:month].presence || params.dig(:times_this_month_entry, :month).presence
        return raw if raw.to_s.match?(TimesThisMonthEntry::MONTH_FORMAT)

        Date.current.strftime("%Y-%m")
      end

      def reset_month_if_needed!
        TimesThisMonthEntry.reset_stale_months!(current_user.times_this_month_entries, requested_month)
      end

      def create_params
        permitted = params.require(:times_this_month_entry).permit(:title, :count, :month)
        {
          title: permitted[:title].to_s.strip,
          count: permitted.key?(:count) ? permitted[:count] : 0,
          month: requested_month
        }
      end

      def update_params
        permitted = params.require(:times_this_month_entry).permit(:title, :count, :month)
        attrs = {}
        attrs[:title] = permitted[:title].to_s.strip if permitted.key?(:title)
        attrs[:count] = permitted[:count] if permitted.key?(:count)
        attrs[:month] = requested_month if permitted.key?(:month) || params[:month].present?
        attrs[:month] ||= entry_month_after_reset
        attrs
      end

      def entry_month_after_reset
        requested_month
      end
    end
  end
end
