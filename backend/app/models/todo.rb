class Todo < ApplicationRecord
  include HasCategory

  belongs_to :day

  validates :title, presence: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  before_validation :set_defaults

  scope :ordered, -> { order(:position, :id) }

  def payload
    {
      id: id,
      title: title,
      completed: completed,
      position: position
    }.merge(category_payload)
  end

  private

  def set_defaults
    self.completed = false if completed.nil?
    return if position.present?

    # New todos land at the top of the day list.
    day&.todos&.update_all("position = position + 1")
    self.position = 0
  end
end
