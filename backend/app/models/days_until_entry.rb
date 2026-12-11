class DaysUntilEntry < ApplicationRecord
  belongs_to :user

  validates :title, presence: true
  validates :target_date, presence: true

  scope :ordered, -> { order(:target_date, :title, :id) }

  def payload
    {
      id: id,
      title: title,
      date: target_date.iso8601
    }
  end
end
