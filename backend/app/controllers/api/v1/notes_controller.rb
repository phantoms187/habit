module Api
  module V1
    class NotesController < ApplicationController
      def create
        note = find_or_create_day!.notes.create!(note_params)
        render json: note.payload, status: :created
      end

      def update
        note = find_owned!(Note)
        note.update!(note_params)
        render json: note.payload
      end

      def destroy
        find_owned!(Note).destroy!
        head :no_content
      end

      private

      def note_params
        params.require(:note).permit(:title, :body)
      end
    end
  end
end
