class TimesThisMonthEntry < ApplicationRecord
  MONTH_FORMAT = /\A\d{4}-\d{2}\z/

  belongs_to :user

  validates :title, presence: true
  validates :count, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :month, presence: true, format: { with: MONTH_FORMAT }

  scope :ordered, -> { order(:title, :id) }

  def payload
    {
      id: id,
      title: title,
      count: count,
      month: month
    }
  end

  # Zero every counter whose stored month differs from `current_month`.
  def self.reset_stale_months!(relation, current_month)
    relation.where.not(month: current_month).update_all(count: 0, month: current_month, updated_at: Time.current)
  end
end
