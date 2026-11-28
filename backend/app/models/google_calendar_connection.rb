# Per-user Google Calendar OAuth + sync state.
#
# Created by Google signup/sign-in auto-connect (or silent callback bootstrap).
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

  # Refresh + persist access_token / access_token_expires_at via OauthClient.
  def refresh_access_token!
    GoogleCalendar::OauthClient.refresh_and_store!(connection: self)
  end

  def ensure_access_token!
    GoogleCalendar::OauthClient.ensure_access_token!(connection: self)
  end

  def payload
    {
      connected: connected?,
      calendar_id: calendar_id,
      calendar_background_color: calendar_background_color,
      last_pulled_at: last_pulled_at&.iso8601,
      channel_expires_at: channel_expires_at&.iso8601
    }
  end

  private

  def default_calendar_id
    self.calendar_id = "primary" if calendar_id.blank?
  end
end
