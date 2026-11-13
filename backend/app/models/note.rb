class Note < ApplicationRecord
  belongs_to :day

  validates :body, presence: true

  scope :ordered, -> { order(updated_at: :desc, id: :desc) }

  def payload
    {
      id: id,
      title: title,
      body: body,
      updated_at: updated_at.iso8601
    }
  end
end
