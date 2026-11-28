class ScheduleItem < ApplicationRecord
  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/
  PRESET_CATEGORIES = %w[work dogs music health growth].freeze

  belongs_to :day

  # Set while applying a Google pull so PushHabitEvent does not echo back.
  attr_accessor :suppress_google_push

  validates :title, presence: true
  validates :starts_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }
  validates :ends_at, format: { with: TIME_FORMAT, message: "must be HH:MM" }, allow_blank: true
  HEX_COLOR = /\A#[0-9A-Fa-f]{6}\z/

  validates :category, length: { maximum: 40 }, allow_blank: true
  validates :category_color, format: { with: HEX_COLOR, message: "must be #RRGGBB" }, allow_blank: true
  validates :sync_origin, inclusion: { in: %w[habit google] }, allow_blank: true
  validate :day_bounds_required
  validate :ends_at_after_starts_at
  validate :within_wake_and_bed

  before_validation :normalize_category

  scope :ordered, -> { order(:starts_at, :id) }

  def payload
    {
      id: id,
      title: title,
      starts_at: starts_at,
      ends_at: ends_at,
      category: category,
      category_color: category_color,
      google_event_id: google_event_id,
      sync_origin: sync_origin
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

  def day_bounds_required
    return if day&.bounds_set?

    errors.add(:base, "Set wake-up and bedtime before adding events")
  end

  def ends_at_after_starts_at
    return if ends_at.blank? || starts_at.blank?
    return unless starts_at.match?(TIME_FORMAT) && ends_at.match?(TIME_FORMAT)

    if day&.bounds_set?
      start_c = day.continuum_minutes(starts_at)
      end_c = day.continuum_minutes(ends_at)
      return if start_c && end_c && end_c >= start_c
    elsif ends_at >= starts_at
      return
    end

    errors.add(:ends_at, "must be after the start time")
  end

  def within_wake_and_bed
    return unless day&.bounds_set?
    return unless starts_at.to_s.match?(TIME_FORMAT)

    wake = Day.parse_minutes(day.wake_at)
    bed_end = day.bed_continuum_minutes
    start_c = day.continuum_minutes(starts_at)
    return if wake.nil? || bed_end.nil? || start_c.nil?

    unless start_c > wake && start_c < bed_end
      errors.add(:starts_at, "must be between wake-up and bedtime")
      return
    end

    return if ends_at.blank?
    return unless ends_at.match?(TIME_FORMAT)

    end_c = day.continuum_minutes(ends_at)
    return if end_c.nil?

    return if end_c >= start_c && end_c <= bed_end

    errors.add(:ends_at, "must be between wake-up and bedtime")
  end
end
