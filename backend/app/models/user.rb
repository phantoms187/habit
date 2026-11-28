class User < ApplicationRecord
  has_many :days, dependent: :destroy
  has_one :google_calendar_connection, dependent: :destroy

  validates :clerk_user_id, presence: true, uniqueness: true
end
