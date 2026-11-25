class ScheduleItem < ApplicationRecord
  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/
  PRESET_CATEGORIES = %w[work dogs music health growth].freeze

  belongs_to :day

  validates :title, presence: true
  validates :starts_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }
  validates :ends_at, format: { with: TIME_FORMAT, message: "must be HH:MM" }, allow_blank: true
  HEX_COLOR = /\A#[0-9A-Fa-f]{6}\z/

  validates :category, length: { maximum: 40 }, allow_blank: true
  validates :category_color, format: { with: HEX_COLOR, message: "must be #RRGGBB" }, allow_blank: true
  validate :ends_at_after_starts_at

  before_validation :normalize_category

  scope :ordered, -> { order(:starts_at, :id) }

  def payload
    {
      id: id,
      title: title,
      starts_at: starts_at,
      ends_at: ends_at,
      category: category,
      category_color: category_color
    }
  end

  private

  def normalize_category
    self.category = category.to_s.strip.presence
    color = category_color.to_s.strip.presence
    if category.blank?
      self.category_color = nil
    elsif %w[dogs music].include?(category) && color&.match?(HEX_COLOR)
      # Shade override for dogs/music only (lighter / current / deeper).
      self.category_color = color.upcase
    elsif PRESET_CATEGORIES.include?(category)
      self.category_color = nil
    elsif color&.match?(HEX_COLOR)
      self.category_color = color.upcase
    else
      self.category_color = nil
    end
  end

  def ends_at_after_starts_at
    return if ends_at.blank? || starts_at.blank?
    return unless starts_at.match?(TIME_FORMAT) && ends_at.match?(TIME_FORMAT)
    return if ends_at >= starts_at

    errors.add(:ends_at, "must be after the start time")
  end
end
