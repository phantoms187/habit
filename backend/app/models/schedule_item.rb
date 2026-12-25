class ScheduleItem < ApplicationRecord
  include HasCategory

  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/

  belongs_to :day

  # Set while applying a Google pull so PushHabitEvent does not echo back.
  attr_accessor :suppress_google_push

  ALL_DAY_STARTS_AT = "00:01"
  ALL_DAY_ENDS_AT = "23:58"
  NEAR_ALL_DAY_START_MAX = 5
  NEAR_ALL_DAY_END_MIN = (23 * 60) + 55

  validates :title, presence: true
  validates :starts_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }
  validates :ends_at, format: { with: TIME_FORMAT, message: "must be HH:MM" }, allow_blank: true
  validates :sync_origin, inclusion: { in: %w[habit google] }, allow_blank: true
  validate :day_bounds_required
  validate :ends_at_after_starts_at
  validate :within_wake_and_bed

  before_validation :assign_all_day_times

  def all_day?
    start_m = Day.parse_minutes(starts_at)
    end_m = Day.parse_minutes(ends_at)
    return false if start_m.nil? || end_m.nil?

    start_m <= NEAR_ALL_DAY_START_MAX && end_m >= NEAR_ALL_DAY_END_MIN
  end

  scope :ordered, -> { order(:starts_at, :id) }

  def payload
    {
      id: id,
      title: title,
      starts_at: starts_at,
      ends_at: ends_at,
      google_event_id: google_event_id,
      sync_origin: sync_origin
    }.merge(category_payload)
  end

  private

  def day_bounds_required
    return if day&.bounds_set?

    errors.add(:base, "Set wake-up and bedtime before adding events")
  end

  def assign_all_day_times
    return unless starts_at.blank? && ends_at.blank?

    self.starts_at = ALL_DAY_STARTS_AT
    self.ends_at = ALL_DAY_ENDS_AT
  end

  def ends_at_after_starts_at
    return if all_day?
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
    return if all_day?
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
