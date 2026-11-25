class Day < ApplicationRecord
  has_many :todos, dependent: :destroy
  has_many :schedule_items, dependent: :destroy
  has_many :notes, dependent: :destroy
  has_many :focus_items, dependent: :destroy

  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/

  validates :date, presence: true, uniqueness: true
  validates :wake_at, :bed_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }

  def payload
    {
      id: id,
      date: date.iso8601,
      wake_at: wake_at,
      bed_at: bed_at,
      todos: todos.ordered.map(&:payload),
      schedule_items: schedule_items.ordered.map(&:payload),
      notes: notes.ordered.map(&:payload),
      excitements: focus_items.ordered.where(kind: "excitement").map(&:payload),
      exercises: focus_items.ordered.where(kind: "exercise").map(&:payload),
      priorities: focus_items.ordered.where(kind: "priority").map(&:payload)
    }
  end
end
