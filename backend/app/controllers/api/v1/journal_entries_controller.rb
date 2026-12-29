module Api
  module V1
    class JournalEntriesController < ApplicationController
      def index
        start_date = Date.iso8601(params.require(:start))
        end_date = Date.iso8601(params.require(:end))
        if end_date < start_date
          return render json: { error: "Invalid date range." }, status: :bad_request
        end

        entries = current_user.journal_entries.where(date: start_date..end_date).index_by(&:date)
        render json: (start_date..end_date).map { |date|
          entries[date]&.payload || JournalEntry.blank_payload(date)
        }
      end

      def show
        date = Date.iso8601(params[:date])
        entry = current_user.journal_entries.find_by(date: date)
        render json: entry&.payload || JournalEntry.blank_payload(date)
      end

      def upsert
        date = Date.iso8601(params[:date])
        entry = current_user.journal_entries.find_or_initialize_by(date: date)
        entry.assign_attributes(journal_entry_attrs)
        entry.save!
        render json: entry.payload
      end

      private

      def journal_entry_attrs
        permitted = params.require(:journal_entry).permit(:title, :body)
        {
          title: permitted[:title].to_s.strip,
          body: permitted[:body].to_s
        }
      end
    end
  end
end
