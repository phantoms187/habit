# Production/demo Clerk user sample data. Local db:seed still uses user_seed_local_demo.
#
#   HABIT_DEMO_USER_ID=user_... bundle exec rake demo:seed
#   HABIT_DEMO_USER_ID=user_... bundle exec rake demo:reset
#
# reset deletes only that Clerk user's Habit rows, then reseeds. Other users are left alone.
namespace :demo do
  desc "Seed sample Habit rows for HABIT_DEMO_USER_ID"
  task seed: :environment do
    user = DemoHabitSeeder.seed!
    puts "Seeded demo Habit data for #{user.clerk_user_id}"
  rescue DemoHabitSeeder::Error => e
    abort e.message
  end

  desc "Reset only the HABIT_DEMO_USER_ID Habit rows, then reseed"
  task reset: :environment do
    user = DemoHabitSeeder.reset!
    puts "Reset demo Habit data for #{user.clerk_user_id}"
  rescue DemoHabitSeeder::Error => e
    abort e.message
  end
end
