require "test_helper"

class DemoHabitSeederTest < ActiveSupport::TestCase
  setup do
    @other = User.create!(clerk_user_id: "user_other_keep", email: "other@example.com")
    other_day = @other.days.create!(date: DemoHabitSeeder.today)
    other_day.todos.create!(title: "Keep this todo", position: 0)
    @prev_demo_id = ENV["HABIT_DEMO_USER_ID"]
    @prev_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
    ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
  end

  teardown do
    ENV["HABIT_DEMO_USER_ID"] = @prev_demo_id
    ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
  end

  test "seeds sample rows for Habit local today without touching other users" do
    travel_to Time.utc(2026, 12, 27, 3, 0, 0) do
      user = DemoHabitSeeder.seed!(clerk_user_id: "user_clerk_demo")

      assert_equal Date.new(2026, 12, 26), DemoHabitSeeder.today
      assert_equal "user_clerk_demo", user.clerk_user_id
      day = user.days.find_by!(date: Date.new(2026, 12, 26))
      assert_nil user.days.find_by(date: Date.new(2026, 12, 27))
      assert_equal 3, day.todos.count
      assert_equal 3, day.schedule_items.count
      assert_equal 1, day.notes.count
      assert_equal 1, day.focus_items.where(kind: "priority").count
      assert_equal [ "Keep this todo" ], @other.days.first.todos.map(&:title)
    end
  end

  test "reset replaces only the demo user's rows" do
    user = DemoHabitSeeder.seed!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 26))
    user.days.first.todos.create!(title: "Visitor edit", position: 9)

    DemoHabitSeeder.reset!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 26))

    titles = user.days.first.todos.order(:position).map(&:title)
    assert_equal [ "Drink a glass of water", "Take a walk outside", "Write in the evening journal" ], titles
    assert_equal [ "Keep this todo" ], @other.reload.days.first.todos.map(&:title)
  end

  test "refresh seeds today when an older demo day already exists" do
    ENV["HABIT_DEMO_USER_ID"] = "user_clerk_demo"
    DemoHabitSeeder.seed!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 20))
    user = User.find_by!(clerk_user_id: "user_clerk_demo")

    travel_to Time.utc(2026, 12, 27, 3, 0, 0) do
      DemoHabitSeeder.refresh_for_user!(user)
    end

    today = user.days.find_by!(date: Date.new(2026, 12, 26))
    assert_equal 3, today.todos.count
    assert_equal 3, today.schedule_items.count
    assert user.days.find_by(date: Date.new(2026, 12, 20))
    assert_equal [ "Keep this todo" ], @other.reload.days.first.todos.map(&:title)
  end

  test "refresh ignores other users and a missing demo id" do
    ENV["HABIT_DEMO_USER_ID"] = "user_clerk_demo"
    DemoHabitSeeder.refresh_for_user!(@other)
    assert_equal 0, @other.days.first.schedule_items.count

    ENV["HABIT_DEMO_USER_ID"] = ""
    demo = User.create!(clerk_user_id: "user_clerk_demo", email: "habit-demo@dwdavis187.dev")
    DemoHabitSeeder.refresh_for_user!(demo)
    assert_equal 0, demo.days.count
  end

  test "refuses the local seed id" do
    error = assert_raises(DemoHabitSeeder::Error) do
      DemoHabitSeeder.seed!(clerk_user_id: "user_seed_local_demo")
    end
    assert_match(/not a Clerk user/, error.message)
  end
end
