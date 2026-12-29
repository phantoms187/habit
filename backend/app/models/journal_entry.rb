class JournalEntry < ApplicationRecord
  belongs_to :user

  validates :date, presence: true, uniqueness: { scope: :user_id }
  validates :title, length: { maximum: 200 }

  def payload
    {
      id: id,
      date: date.iso8601,
      title: title.to_s,
      body: body.to_s,
      updated_at: updated_at&.iso8601
    }
  end

  def self.blank_payload(date)
    {
      id: nil,
      date: date.iso8601,
      title: "",
      body: "",
      updated_at: nil
    }
  end
end
