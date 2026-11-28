# Per-user Google Calendar OAuth + sync state (sketch).
#
# Created by Google signup/sign-in auto-connect only (not a Connect button).
# Email/password users typically have no row. Encrypt refresh tokens before prod.
class GoogleCalendarConnection < ApplicationRecord
  belongs_to :user

  validates :user_id, uniqueness: true
  validates :calendar_id, presence: true

  before_validation :default_calendar_id

  def connected?
    refresh_token.present?
  end

  def access_token_expired?
    access_token_expires_at.blank? || access_token_expires_at <= Time.current
  end

  def payload
    {
      connected: connected?,
      calendar_id: calendar_id,
      last_pulled_at: last_pulled_at&.iso8601,
      channel_expires_at: channel_expires_at&.iso8601
    }
  end

  private

  def default_calendar_id
    self.calendar_id = "primary" if calendar_id.blank?
  end
end
