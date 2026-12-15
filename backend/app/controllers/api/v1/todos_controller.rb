module Api
  module V1
    class TodosController < ApplicationController
      def create
        todo = find_or_create_day!.todos.create!(todo_params)
        render json: todo.payload, status: :created
      end

      def update
        todo = find_owned!(Todo)
        todo.update!(todo_params)
        render json: todo.payload
      end

      def destroy
        find_owned!(Todo).destroy!
        head :no_content
      end

      private

      def todo_params
        params.require(:todo).permit(:title, :completed, :position, :category, :category_color)
      end
    end
  end
end
