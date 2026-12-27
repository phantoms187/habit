require "test_helper"

class ReusableEventTest < ActiveSupport::TestCase
  setup do
    @user = User.create!(clerk_user_id: "user_model_reusable_event")
  end

  test "requires a title" do
    assert_not @user.reusable_events.build(title: "").valid?
  end

  test "defaults to a regular event and normalizes category" do
    event = @user.reusable_events.create!(title: "Walk", category: " errands ", category_color: "#aabbcc")
    assert_equal false, event.daily_task
    assert_equal "errands", event.category
    assert_equal "#AABBCC", event.category_color
  end

  test "rejects a nil daily_task" do
    assert_not @user.reusable_events.build(title: "Walk", daily_task: nil).valid?
  end

  test "is removed with its user" do
    @user.reusable_events.create!(title: "Walk")
    assert_difference -> { ReusableEvent.count }, -1 do
      @user.destroy!
    end
  end
end
