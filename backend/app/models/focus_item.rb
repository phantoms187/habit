class FocusItem < ApplicationRecord
  KINDS = %w[excitement exercise priority].freeze

  belongs_to :day

  validates :title, presence: true
  validates :kind, inclusion: { in: KINDS }
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  before_validation :set_position

  scope :ordered, -> { order(:position, :id) }

  def payload
    {
      id: id,
      kind: kind,
      title: title,
      position: position
    }
  end

  private

  def set_position
    return if position.present? || day.nil? || kind.blank?

    # New focus items land at the top of their kind list.
    day.focus_items.where(kind: kind).update_all("position = position + 1")
    self.position = 0
  end
end
