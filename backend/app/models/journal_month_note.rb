class JournalMonthNote < ApplicationRecord
  belongs_to :user

  validates :month_start, :body, presence: true

  scope :ordered, -> { order(updated_at: :desc, id: :desc) }

  def payload
    {
      id: id,
      month_start: month_start.iso8601,
      title: title,
      body: body,
      updated_at: updated_at.iso8601
    }
  end
end
