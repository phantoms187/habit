class Recording < ApplicationRecord
  belongs_to :user

  validates :name, presence: true
  validates :recorded_on, presence: true
  validates :mime_type, presence: true

  scope :ordered, -> { order(:created_at, :id) }
  scope :on_date, ->(date) { where(recorded_on: date) }

  def payload
    {
      id: id,
      name: name,
      mime_type: mime_type,
      date: recorded_on.iso8601,
      created_at: created_at.iso8601,
      byte_size: audio&.bytesize || 0
    }
  end
end
