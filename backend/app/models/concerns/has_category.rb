# Shared schedule/todo category name + optional #RRGGBB color.
module HasCategory
  extend ActiveSupport::Concern

  PRESET_CATEGORIES = %w[work dogs music health growth].freeze
  HEX_COLOR = /\A#[0-9A-Fa-f]{6}\z/

  included do
    validates :category, length: { maximum: 40 }, allow_blank: true
    validates :category_color, format: { with: HEX_COLOR, message: "must be #RRGGBB" }, allow_blank: true
    before_validation :normalize_category
  end

  def category_payload
    {
      category: category,
      category_color: category_color
    }
  end

  private

  def normalize_category
    self.category = category.to_s.strip.presence
    color = category_color.to_s.strip.presence
    # Keep any valid hex (custom tags, dogs/music shades, Google classic palette).
    # Preset names without an explicit hex still clear color via the form/API.
    if color&.match?(HEX_COLOR)
      self.category_color = color.upcase
    else
      self.category_color = nil
    end
  end
end
