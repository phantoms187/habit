class User < ApplicationRecord
  has_many :days, dependent: :destroy

  validates :clerk_user_id, presence: true, uniqueness: true
end
