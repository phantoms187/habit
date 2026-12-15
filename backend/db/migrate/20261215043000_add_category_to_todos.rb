class AddCategoryToTodos < ActiveRecord::Migration[8.1]
  def change
    add_column :todos, :category, :string
    add_column :todos, :category_color, :string
  end
end
