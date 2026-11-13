class Day < ApplicationRecord
  has_many :todos, dependent: :destroy
  has_many :schedule_items, dependent: :destroy
  has_many :notes, dependent: :destroy

  validates :date, presence: true, uniqueness: true

  def payload
    {
      id: id,
      date: date.iso8601,
      todos: todos.ordered.map(&:payload),
      schedule_items: schedule_items.ordered.map(&:payload),
      notes: notes.ordered.map(&:payload)
    }
  end
end
