# Saved event details a user can add to any day's schedule.
class ReusableEvent < ApplicationRecord
  include HasCategory

  belongs_to :user

  validates :title, presence: true
  validates :daily_task, inclusion: { in: [ true, false ] }

  scope :ordered, -> { order(:id) }

  def payload
    {
      id: id,
      title: title,
      daily_task: daily_task
    }.merge(category_payload)
  end
end
