class User < ApplicationRecord
  has_many :days, dependent: :destroy
  has_many :weeks, dependent: :destroy
  has_many :recordings, dependent: :destroy
  has_many :days_until_entries, dependent: :destroy
  has_many :dogs, dependent: :destroy
  has_many :times_this_month_entries, dependent: :destroy
  has_many :reusable_events, dependent: :destroy
  has_many :journal_entries, dependent: :destroy
  has_many :journal_notes, dependent: :destroy
  has_many :journal_month_notes, dependent: :destroy
  has_one :google_calendar_connection, dependent: :destroy

  validates :clerk_user_id, presence: true, uniqueness: true

  def calendar_sync_wanted?
    calendar_sync_wanted
  end
end
