class Day < ApplicationRecord
  belongs_to :user, optional: true

  has_many :todos, dependent: :destroy
  has_many :schedule_items, dependent: :destroy
  has_many :notes, dependent: :destroy
  has_many :focus_items, dependent: :destroy

  validates :date, presence: true, uniqueness: { scope: :user_id }

  def payload
    {
      id: id,
      date: date.iso8601,
      todos: todos.ordered.map(&:payload),
      schedule_items: schedule_items.ordered.map(&:payload),
      notes: notes.ordered.map(&:payload),
      excitements: focus_items.ordered.where(kind: "excitement").map(&:payload),
      exercises: focus_items.ordered.where(kind: "exercise").map(&:payload),
      priorities: focus_items.ordered.where(kind: "priority").map(&:payload)
    }
  end
end
