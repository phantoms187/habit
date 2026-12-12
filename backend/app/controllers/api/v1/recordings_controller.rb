require "base64"

module Api
  module V1
    class RecordingsController < ApplicationController
      def index
        scope = current_user.recordings.ordered
        scope = scope.on_date(Date.iso8601(params[:date])) if params[:date].present?
        render json: scope.map(&:payload)
      end

      def show
        render json: owned_recording.payload
      end

      def create
        recording = current_user.recordings.create!(recording_attrs)
        render json: recording.payload, status: :created
      end

      def update
        recording = owned_recording
        recording.update!(recording_attrs)
        render json: recording.payload
      end

      def destroy
        owned_recording.destroy!
        head :no_content
      end

      def audio
        recording = owned_recording
        send_data recording.audio.to_s, type: recording.mime_type, disposition: "inline"
      end

      private

      def owned_recording
        current_user.recordings.find(params[:id])
      end

      def recording_attrs
        permitted = params.require(:recording).permit(:name, :date, :recorded_on, :mime_type, :data_base64)
        attrs = {}
        attrs[:name] = permitted[:name].to_s.strip if permitted.key?(:name)
        raw_date = permitted[:date].presence || permitted[:recorded_on].presence
        attrs[:recorded_on] = Date.iso8601(raw_date.to_s) if raw_date.present?
        attrs[:mime_type] = permitted[:mime_type].presence || "audio/webm" if permitted.key?(:mime_type) || action_name == "create"
        if permitted.key?(:data_base64)
          attrs[:audio] = Base64.decode64(permitted[:data_base64].to_s)
        elsif action_name == "create"
          attrs[:audio] = "".b
        end
        attrs
      end
    end
  end
end
