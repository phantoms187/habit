module Api
  module V1
    class DaysUntilEntriesController < ApplicationController
      def index
        render json: current_user.days_until_entries.ordered.map(&:payload)
      end

      def show
        render json: owned_entry.payload
      end

      def create
        entry = current_user.days_until_entries.create!(entry_params)
        render json: entry.payload, status: :created
      end

      def update
        entry = owned_entry
        entry.update!(entry_params)
        render json: entry.payload
      end

      def destroy
        owned_entry.destroy!
        head :no_content
      end

      private

      def owned_entry
        current_user.days_until_entries.find(params[:id])
      end

      def entry_params
        permitted = params.require(:days_until_entry).permit(:title, :date, :target_date)
        attrs = {}
        attrs[:title] = permitted[:title].to_s.strip if permitted.key?(:title)
        raw_date = permitted[:date].presence || permitted[:target_date].presence
        attrs[:target_date] = Date.iso8601(raw_date.to_s) if raw_date.present?
        attrs
      end
    end
  end
end
