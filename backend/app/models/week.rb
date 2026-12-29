class Week < ApplicationRecord
  belongs_to :user

  has_many :week_review_items, dependent: :destroy

  before_validation :normalize_week_start

  validates :week_start, presence: true, uniqueness: { scope: :user_id }

  # Weeks run Sunday to Saturday, matching the web WeekPicker.
  def self.start_for(date)
    date.beginning_of_week(:sunday)
  end

  def self.find_or_create_for!(user, iso_date)
    week_start = start_for(Date.iso8601(iso_date.to_s))
    user.weeks.find_by(week_start: week_start) || user.weeks.create_or_find_by!(week_start: week_start)
  end

  def payload
    {
      id: id,
      week_start: week_start.iso8601,
      big_wins: week_review_items.ordered.where(kind: "big_win").map(&:payload),
      improvements: week_review_items.ordered.where(kind: "improvement").map(&:payload),
      plans: plans_payload
    }
  end

  private

  def plans_payload
    grouped = week_review_items.ordered
      .where(kind: WeekReviewItem::PLAN_CATEGORIES.map { |category| "plan_#{category}" })
      .group_by(&:kind)
    WeekReviewItem::PLAN_CATEGORIES.to_h do |category|
      [ category, (grouped["plan_#{category}"] || []).map(&:payload) ]
    end
  end

  def normalize_week_start
    self.week_start = Week.start_for(week_start) if week_start
  end
end
