class ScheduleItem < ApplicationRecord
  include HasCategory

  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/

  belongs_to :day

  # Set while applying a Google pull so PushHabitEvent does not echo back.
  attr_accessor :suppress_google_push

  validates :title, presence: true
  validates :starts_at, presence: true, format: { with: TIME_FORMAT, message: "must be HH:MM" }
  validates :ends_at, format: { with: TIME_FORMAT, message: "must be HH:MM" }, allow_blank: true
  validates :sync_origin, inclusion: { in: %w[habit google] }, allow_blank: true
  validate :ends_at_after_starts_at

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

  def ends_at_after_starts_at
    return if ends_at.blank? || starts_at.blank?
    return unless starts_at.match?(TIME_FORMAT) && ends_at.match?(TIME_FORMAT)
    return if ends_at >= starts_at

    errors.add(:ends_at, "must be after the start time")
  end
end
