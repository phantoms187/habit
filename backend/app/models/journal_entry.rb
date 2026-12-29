class JournalEntry < ApplicationRecord
  belongs_to :user

  validates :date, presence: true
  validates :title, length: { maximum: 200 }
  validate :title_or_body_present

  scope :ordered, -> { order(:date, :created_at, :id) }

  def payload
    {
      id: id,
      date: date.iso8601,
      title: title.to_s,
      body: body.to_s,
      created_at: created_at&.iso8601,
      updated_at: updated_at&.iso8601
    }
  end

  private

  def title_or_body_present
    return if title.present? || body.present?

    errors.add(:base, "Add a title or some entry text.")
  end
end
