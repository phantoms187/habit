require "test_helper"

module GoogleCalendar
  class ColorsTest < ActiveSupport::TestCase
    setup do
      Colors.clear_cache!
    end

    teardown do
      Colors.clear_cache!
    end

    test "event_background maps classic colorId to hex" do
      assert_equal "#A4BDFC", Colors.event_background("1")
      assert_equal "#DC2127", Colors.event_background(11)
    end

    test "calendar_background prefers backgroundColor over colorId" do
      entry = { "backgroundColor" => "#16a765", "colorId" => "1" }
      assert_equal "#16A765", Colors.calendar_background(entry)

      by_id = { "colorId" => "8" }
      assert_equal "#16A765", Colors.calendar_background(by_id)
    end

    test "resolve_event_background uses event colorId then calendar fallback" do
      assert_equal "#FBD75B", Colors.resolve_event_background(color_id: "5", calendar_background: "#16A765")
      assert_equal "#16A765", Colors.resolve_event_background(color_id: nil, calendar_background: "#16A765")
      assert_nil Colors.resolve_event_background(color_id: nil, calendar_background: nil)
    end

    test "nearest_event_color_id exact match" do
      assert_equal "4", Colors.nearest_event_color_id("#FF887C")
      assert_equal "4", Colors.nearest_event_color_id("ff887c")
    end

    test "nearest_event_color_id picks closest classic hex" do
      # Near flamingo #FF887C
      assert_equal "4", Colors.nearest_event_color_id("#FF8080")
      # Near banana #FBD75B
      assert_equal "5", Colors.nearest_event_color_id("#F8D060")
      # Near graphite #E1E1E1
      assert_equal "8", Colors.nearest_event_color_id("#D6D6D6")
    end

    test "nearest_event_color_id returns nil for blank" do
      assert_nil Colors.nearest_event_color_id(nil)
      assert_nil Colors.nearest_event_color_id("")
      assert_nil Colors.nearest_event_color_id("not-a-color")
    end

    test "cached palette is used when present" do
      Rails.cache.write(
        Colors::CACHE_KEY,
        { event: { "1" => "#A4BDFC" }, calendar: { "8" => "#16A765" } },
        expires_in: Colors::CACHE_TTL
      )
      assert_equal "#A4BDFC", Colors.event_background("1", access_token: "ignored")
      assert_equal "#16A765", Colors.calendar_background({ "colorId" => "8" }, access_token: "ignored")
    end
  end
end
