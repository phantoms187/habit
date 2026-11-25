class ScheduleItem < ApplicationRecord
  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/
  PRESET_CATEGORIES = %w[work dogs music health growth].freeze

  belongs_to :day

  validates :title, presence: true
  validates :starts_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }
  validates :ends_at, format: { with: TIME_FORMAT, message: "must be HH:MM" }, allow_blank: true
  validates :category, length: { maximum: 40 }, allow_blank: true
  validate :ends_at_after_starts_at

  before_validation :normalize_category

  scope :ordered, -> { order(:starts_at, :id) }

  def payload
    {
      id: id,
      title: title,
      starts_at: starts_at,
      ends_at: ends_at,
      category: category
    }
  end

  private

  def normalize_category
    self.category = category.to_s.strip.presence
  end

  def ends_at_after_starts_at
    return if ends_at.blank? || starts_at.blank?
    return unless starts_at.match?(TIME_FORMAT) && ends_at.match?(TIME_FORMAT)
    return if ends_at >= starts_at

    errors.add(:ends_at, "must be after the start time")
  end
end
