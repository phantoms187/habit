# Seeds sample Habit rows for one Clerk demo user id.
# Never touches other users. Refuses the local-only seed id.
#
# Sample rows are dated for Habit's local calendar day (HABIT_DEFAULT_TIME_ZONE,
# default America/Los_Angeles), matching the SPA's localIsoDate rather than UTC.
# A one-time seed is not enough: existing rows stay on the old date. After the
# demo Clerk session reaches the Rails API, refresh_for_user! seeds "today"
# again. The Vercel mint route cannot reach Postgres.
class DemoHabitSeeder
  LOCAL_SEED_USER_ID = "user_seed_local_demo"
  DEMO_EMAIL = "habit-demo@dwdavis187.dev"
  DEFAULT_TIME_ZONE = "America/Los_Angeles"

  SAMPLE_TODOS = [
    { title: "Drink a glass of water", completed: true, position: 0 },
    { title: "Take a walk outside", completed: false, position: 1 },
    { title: "Write in the evening journal", completed: false, position: 2 }
  ].freeze

  SAMPLE_SCHEDULE = [
    { title: "Morning stretch", starts_at: "07:30", ends_at: "07:45" },
    { title: "Deep work", starts_at: "09:00", ends_at: "11:30" },
    { title: "Evening wind-down", starts_at: "21:00", ends_at: "21:30" }
  ].freeze

  SAMPLE_NOTE = {
    title: "Today's intention",
    body: "This is a shared Habit demo. Sample plans reset on request; edits are visible to every visitor."
  }.freeze

  SAMPLE_PRIORITY = { kind: "priority", title: "Finish one meaningful thing", position: 0 }.freeze

  class Error < StandardError; end

  def self.today
    time_zone.today
  end

  def self.time_zone
    name = ENV.fetch("HABIT_DEFAULT_TIME_ZONE", DEFAULT_TIME_ZONE)
    ActiveSupport::TimeZone[name] || ActiveSupport::TimeZone[DEFAULT_TIME_ZONE]
  end

  def self.seed!(clerk_user_id: ENV["HABIT_DEMO_USER_ID"], date: today)
    new(clerk_user_id: clerk_user_id, date: date).seed!
  end

  def self.reset!(clerk_user_id: ENV["HABIT_DEMO_USER_ID"], date: today)
    new(clerk_user_id: clerk_user_id, date: date).reset!
  end

  # Called after Clerk auth. No-ops unless this request is the configured demo user.
  def self.refresh_for_user!(user)
    demo_id = ENV["HABIT_DEMO_USER_ID"].to_s.strip
    return if demo_id.blank? || demo_id == LOCAL_SEED_USER_ID
    return if user.nil? || user.clerk_user_id != demo_id

    seeder = new(clerk_user_id: demo_id, date: today)
    return user if seeder.today_seeded?(user)

    seeder.seed!
  rescue Error => e
    Rails.logger.warn("[DemoHabitSeeder] refresh skipped: #{e.message}")
    user
  end

  def initialize(clerk_user_id:, date: self.class.today)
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
      user.reusable_events.destroy_all
      user.google_calendar_connection&.destroy
    end
    seed!
  end

  def today_seeded?(user)
    day = user.days.find_by(date: @date)
    return false unless day

    SAMPLE_TODOS.all? { |todo| day.todos.exists?(title: todo[:title]) } &&
      SAMPLE_SCHEDULE.all? { |item| day.schedule_items.exists?(title: item[:title], starts_at: item[:starts_at]) } &&
      day.notes.exists?(title: SAMPLE_NOTE[:title]) &&
      day.focus_items.exists?(kind: SAMPLE_PRIORITY[:kind], title: SAMPLE_PRIORITY[:title])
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
    SAMPLE_TODOS.each do |attrs|
      day.todos.find_or_create_by!(title: attrs[:title]) do |todo|
        todo.completed = attrs[:completed]
        todo.position = attrs[:position]
      end
    end

    SAMPLE_SCHEDULE.each do |attrs|
      day.schedule_items.find_or_create_by!(title: attrs[:title], starts_at: attrs[:starts_at]) do |item|
        item.ends_at = attrs[:ends_at]
      end
    end

    day.notes.find_or_create_by!(title: SAMPLE_NOTE[:title]) do |note|
      note.body = SAMPLE_NOTE[:body]
    end

    day.focus_items.find_or_create_by!(kind: SAMPLE_PRIORITY[:kind], title: SAMPLE_PRIORITY[:title]) do |item|
      item.position = SAMPLE_PRIORITY[:position]
    end
  end
end
