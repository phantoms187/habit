module Api
  module V1
    class JournalNotesController < ApplicationController
      def index
        week_start = Date.iso8601(params.require(:week_start).to_s)
        render json: current_user.journal_notes.where(week_start: week_start).ordered.map(&:payload)
      end

      def create
        attrs = params.require(:journal_note).permit(:week_start, :title, :body)
        week_start = Date.iso8601(attrs.require(:week_start).to_s)
        note = current_user.journal_notes.create!(
          week_start: week_start,
          title: attrs[:title].to_s.strip,
          body: attrs[:body]
        )
        render json: note.payload, status: :created
      end

      def destroy
        current_user.journal_notes.find(params[:id]).destroy!
        head :no_content
      end
    end
  end
end
