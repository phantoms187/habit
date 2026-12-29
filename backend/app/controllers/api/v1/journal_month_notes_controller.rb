module Api
  module V1
    class JournalMonthNotesController < ApplicationController
      def index
        month_start = Date.iso8601(params.require(:month_start).to_s).beginning_of_month
        render json: current_user.journal_month_notes.where(month_start: month_start).ordered.map(&:payload)
      end

      def create
        attrs = params.require(:journal_month_note).permit(:month_start, :title, :body)
        month_start = Date.iso8601(attrs.require(:month_start).to_s).beginning_of_month
        note = current_user.journal_month_notes.create!(
          month_start: month_start,
          title: attrs[:title].to_s.strip,
          body: attrs[:body]
        )
        render json: note.payload, status: :created
      end

      def destroy
        current_user.journal_month_notes.find(params[:id]).destroy!
        head :no_content
      end
    end
  end
end
