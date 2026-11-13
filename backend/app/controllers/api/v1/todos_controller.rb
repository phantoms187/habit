module Api
  module V1
    class TodosController < ApplicationController
      def create
        todo = find_or_create_day!.todos.create!(todo_params)
        render json: todo.payload, status: :created
      end

      def update
        todo = Todo.find(params[:id])
        todo.update!(todo_params)
        render json: todo.payload
      end

      def destroy
        Todo.find(params[:id]).destroy!
        head :no_content
      end

      private

      def todo_params
        params.require(:todo).permit(:title, :completed, :position)
      end
    end
  end
end
