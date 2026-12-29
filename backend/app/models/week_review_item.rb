class WeekReviewItem < ApplicationRecord
  PLAN_CATEGORIES = %w[personal work family dogs].freeze
  KINDS = (%w[big_win improvement] + PLAN_CATEGORIES.map { |category| "plan_#{category}" }).freeze

  belongs_to :week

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
    return if position.present? || week.nil? || kind.blank?

    # New review items land at the top of their kind list, like focus items.
    week.week_review_items.where(kind: kind).update_all("position = position + 1")
    self.position = 0
  end
end
