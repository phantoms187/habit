module Api
  module V1
    class JournalEntriesController < ApplicationController
      def index
        start_date = Date.iso8601(params.require(:start))
        end_date = Date.iso8601(params.require(:end))
        if end_date < start_date
          return render json: { error: "Invalid date range." }, status: :bad_request
        end

        entries = current_user.journal_entries.where(date: start_date..end_date).ordered
        render json: entries.map(&:payload)
      end

      def create
        date = Date.iso8601(journal_entry_params.require(:date).to_s)
        entry = current_user.journal_entries.create!(journal_entry_attrs.merge(date: date))
        render json: entry.payload, status: :created
      end

      def update
        entry = current_user.journal_entries.find(params[:id])
        entry.update!(journal_entry_attrs)
        render json: entry.payload
      end

      private

      def journal_entry_params
        params.require(:journal_entry).permit(:date, :title, :body)
      end

      def journal_entry_attrs
        permitted = journal_entry_params
        attrs = {}
        attrs[:title] = permitted[:title].to_s.strip if permitted.key?(:title)
        attrs[:body] = permitted[:body].to_s if permitted.key?(:body)
        attrs
      end
    end
  end
end
