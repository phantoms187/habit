# Production/demo Clerk user sample data. Local db:seed still uses user_seed_local_demo.
#
#   HABIT_DEMO_USER_ID=user_... bundle exec rake demo:seed
#   HABIT_DEMO_USER_ID=user_... bundle exec rake demo:reset
#
# seed writes the sample set onto Habit's local calendar today
# (HABIT_DEFAULT_TIME_ZONE, default America/Los_Angeles), not UTC Date.current
# and not a hardcoded date. reset deletes only that Clerk user's Habit rows,
# then reseeds today. Other users are left alone.
#
# After deploy, the demo user's first authenticated API request also refreshes
# today. The Vercel mint route cannot reach Postgres; Render must have
# HABIT_DEMO_USER_ID for that refresh. Do not run these tasks against production
# from an untrusted shell, and never print DATABASE_URL.
namespace :demo do
  desc "Seed sample Habit rows for HABIT_DEMO_USER_ID"
  task seed: :environment do
    user = DemoHabitSeeder.seed!
    puts "Seeded demo Habit data for #{user.clerk_user_id} on #{DemoHabitSeeder.today.iso8601}"
  rescue DemoHabitSeeder::Error => e
    abort e.message
  end

  desc "Reset only the HABIT_DEMO_USER_ID Habit rows, then reseed"
  task reset: :environment do
    user = DemoHabitSeeder.reset!
    puts "Reset demo Habit data for #{user.clerk_user_id} on #{DemoHabitSeeder.today.iso8601}"
  rescue DemoHabitSeeder::Error => e
    abort e.message
  end
end
