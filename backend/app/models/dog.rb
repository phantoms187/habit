class Dog < ApplicationRecord
  belongs_to :user

  validates :title, presence: true

  scope :ordered, -> { order(:title, :id) }

  def payload
    {
      id: id,
      title: title
    }
  end
end
