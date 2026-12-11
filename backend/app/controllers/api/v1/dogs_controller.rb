module Api
  module V1
    class DogsController < ApplicationController
      def index
        render json: current_user.dogs.ordered.map(&:payload)
      end

      def show
        render json: owned_dog.payload
      end

      def create
        dog = current_user.dogs.create!(dog_params)
        render json: dog.payload, status: :created
      end

      def update
        dog = owned_dog
        dog.update!(dog_params)
        render json: dog.payload
      end

      def destroy
        owned_dog.destroy!
        head :no_content
      end

      private

      def owned_dog
        current_user.dogs.find(params[:id])
      end

      def dog_params
        permitted = params.require(:dog).permit(:title)
        attrs = {}
        attrs[:title] = permitted[:title].to_s.strip if permitted.key?(:title)
        attrs
      end
    end
  end
end
