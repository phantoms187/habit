class JournalNote < ApplicationRecord
  belongs_to :user

  validates :week_start, :body, presence: true

  scope :ordered, -> { order(updated_at: :desc, id: :desc) }

  def payload
    {
      id: id,
      week_start: week_start.iso8601,
      title: title,
      body: body,
      updated_at: updated_at.iso8601
    }
  end
end
