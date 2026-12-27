# Seeds sample Habit rows for one Clerk demo user id.
# Never touches other users. Refuses the local-only seed id.
class DemoHabitSeeder
  LOCAL_SEED_USER_ID = "user_seed_local_demo"
  DEMO_EMAIL = "habit-demo@dwdavis187.dev"

  class Error < StandardError; end

  def self.seed!(clerk_user_id: ENV["HABIT_DEMO_USER_ID"], date: Date.current)
    new(clerk_user_id: clerk_user_id, date: date).seed!
  end

  def self.reset!(clerk_user_id: ENV["HABIT_DEMO_USER_ID"], date: Date.current)
    new(clerk_user_id: clerk_user_id, date: date).reset!
  end

  def initialize(clerk_user_id:, date: Date.current)
    @clerk_user_id = clerk_user_id.to_s.strip
    @date = date
  end

  def seed!
    user = demo_user!
    day = user.days.find_or_create_by!(date: @date)
    seed_day!(day)
    user
  end

  def reset!
    user = User.find_by(clerk_user_id: validated_clerk_user_id!)
    if user
      user.days.destroy_all
      user.recordings.destroy_all
      user.days_until_entries.destroy_all
      user.dogs.destroy_all
      user.times_this_month_entries.destroy_all
      user.google_calendar_connection&.destroy
    end
    seed!
  end

  private

  def validated_clerk_user_id!
    raise Error, "HABIT_DEMO_USER_ID is required" if @clerk_user_id.blank?
    if @clerk_user_id == LOCAL_SEED_USER_ID
      raise Error, "user_seed_local_demo is not a Clerk user"
    end

    @clerk_user_id
  end

  def demo_user!
    User.find_or_create_by!(clerk_user_id: validated_clerk_user_id!) do |user|
      user.email = DEMO_EMAIL
    end
  end

  def seed_day!(day)
    day.todos.find_or_create_by!(title: "Drink a glass of water") do |todo|
      todo.completed = true
      todo.position = 0
    end
    day.todos.find_or_create_by!(title: "Take a walk outside") do |todo|
      todo.position = 1
    end
    day.todos.find_or_create_by!(title: "Write in the evening journal") do |todo|
      todo.position = 2
    end

    day.schedule_items.find_or_create_by!(title: "Morning stretch", starts_at: "07:30") do |item|
      item.ends_at = "07:45"
    end
    day.schedule_items.find_or_create_by!(title: "Deep work", starts_at: "09:00") do |item|
      item.ends_at = "11:30"
    end
    day.schedule_items.find_or_create_by!(title: "Evening wind-down", starts_at: "21:00") do |item|
      item.ends_at = "21:30"
    end

    day.notes.find_or_create_by!(title: "Today's intention") do |note|
      note.body = "This is a shared Habit demo. Sample plans reset on request; edits are visible to every visitor."
    end

    day.focus_items.find_or_create_by!(kind: "priority", title: "Finish one meaningful thing") do |item|
      item.position = 0
    end
  end
end
