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
  validates :daily_task, inclusion: { in: [ true, false ] }
  validates :sync_origin, inclusion: { in: %w[habit google] }, allow_blank: true

  before_validation :assign_all_day_times

  def all_day?
    start_m = parse_hhmm(starts_at)
    end_m = parse_hhmm(ends_at)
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
      sync_origin: sync_origin,
      daily_task: daily_task
    }.merge(category_payload)
  end

  private

  def assign_all_day_times
    return unless starts_at.blank? && ends_at.blank?

    self.starts_at = ALL_DAY_STARTS_AT
    self.ends_at = ALL_DAY_ENDS_AT
  end

  def parse_hhmm(value)
    return nil unless value.to_s.match?(TIME_FORMAT)

    hour, minute = value.split(":").map(&:to_i)
    hour * 60 + minute
  end
end
