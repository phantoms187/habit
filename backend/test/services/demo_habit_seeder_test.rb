require "test_helper"

class DemoHabitSeederTest < ActiveSupport::TestCase
  setup do
    @other = User.create!(clerk_user_id: "user_other_keep", email: "other@example.com")
    other_day = @other.days.create!(date: Date.current)
    other_day.todos.create!(title: "Keep this todo", position: 0)
  end

  test "seeds sample rows for the Clerk demo user without touching other users" do
    user = DemoHabitSeeder.seed!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 26))

    assert_equal "user_clerk_demo", user.clerk_user_id
    day = user.days.find_by!(date: Date.new(2026, 12, 26))
    assert_equal 3, day.todos.count
    assert_equal 3, day.schedule_items.count
    assert_equal 1, day.notes.count
    assert_equal [ "Keep this todo" ], @other.days.first.todos.map(&:title)
  end

  test "reset replaces only the demo user's rows" do
    user = DemoHabitSeeder.seed!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 26))
    user.days.first.todos.create!(title: "Visitor edit", position: 9)

    DemoHabitSeeder.reset!(clerk_user_id: "user_clerk_demo", date: Date.new(2026, 12, 26))

    titles = user.days.first.todos.order(:position).map(&:title)
    assert_equal [ "Drink a glass of water", "Take a walk outside", "Write in the evening journal" ], titles
    assert_equal [ "Keep this todo" ], @other.reload.days.first.todos.map(&:title)
  end

  test "refuses the local seed id" do
    error = assert_raises(DemoHabitSeeder::Error) do
      DemoHabitSeeder.seed!(clerk_user_id: "user_seed_local_demo")
    end
    assert_match(/not a Clerk user/, error.message)
  end
end
