class Day < ApplicationRecord
  belongs_to :user, optional: true

  has_many :todos, dependent: :destroy
  has_many :schedule_items, dependent: :destroy
  has_many :notes, dependent: :destroy
  has_many :focus_items, dependent: :destroy

  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/
  DAY_MINUTES = 24 * 60
  DEFAULT_WAKE_AT = "07:11"
  # 12:11am bedtime — overnight continuum past midnight
  DEFAULT_BED_AT = "00:11"

  before_validation :apply_default_bounds, on: :create

  validates :date, presence: true, uniqueness: { scope: :user_id }
  validates :wake_at, :bed_at,
            format: { with: TIME_FORMAT, message: "must be HH:MM" },
            allow_blank: true

  def bounds_set?
    wake_at.present? && bed_at.present?
  end

  # Fill blank wake/bed; undo mistaken noon "12:11" / quarter-snap "07:15"/"12:15".
  def ensure_default_bounds!
    next_wake = wake_at.presence
    next_bed = bed_at.presence
    next_wake = DEFAULT_WAKE_AT if next_wake.blank? || next_wake == "07:15"
    next_bed = DEFAULT_BED_AT if next_bed.blank? || %w[12:15 12:11 00:15].include?(next_bed)
    return if next_wake == wake_at && next_bed == bed_at

    update!(wake_at: next_wake, bed_at: next_bed)
  end

  # Minutes on the wake→bed continuum (may exceed 1440 when overnight).
  def continuum_minutes(hhmm)
    wake = self.class.parse_minutes(wake_at)
    t = self.class.parse_minutes(hhmm)
    return nil if wake.nil? || t.nil?

    t < wake ? t + DAY_MINUTES : t
  end

  def bed_continuum_minutes
    wake = self.class.parse_minutes(wake_at)
    bed = self.class.parse_minutes(bed_at)
    return nil if wake.nil? || bed.nil?

    bed <= wake ? bed + DAY_MINUTES : bed
  end

  def self.parse_minutes(hhmm)
    return nil unless hhmm.to_s.match?(TIME_FORMAT)

    hour, minute = hhmm.split(":").map(&:to_i)
    hour * 60 + minute
  end

  def payload
    {
      id: id,
      date: date.iso8601,
      wake_at: wake_at,
      bed_at: bed_at,
      todos: todos.ordered.map(&:payload),
      schedule_items: schedule_items.ordered.map(&:payload),
      notes: notes.ordered.map(&:payload),
      excitements: focus_items.ordered.where(kind: "excitement").map(&:payload),
      exercises: focus_items.ordered.where(kind: "exercise").map(&:payload),
      priorities: focus_items.ordered.where(kind: "priority").map(&:payload)
    }
  end

  private

  def apply_default_bounds
    self.wake_at = DEFAULT_WAKE_AT if wake_at.blank?
    self.bed_at = DEFAULT_BED_AT if bed_at.blank?
  end
end
