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
    self.position ||= (day&.todos&.maximum(:position) || -1) + 1
  end
end
