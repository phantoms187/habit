demo_user = User.find_or_create_by!(clerk_user_id: "user_seed_local_demo") do |user|
  user.email = "demo@example.com"
end

today = Date.current
day = demo_user.days.find_or_create_by!(date: today)
day.update!(wake_at: Day::DEFAULT_WAKE_AT, bed_at: Day::DEFAULT_BED_AT) if day.wake_at.blank? || day.bed_at.blank?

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
  note.body = "Move slowly, finish one meaningful thing, and leave the rest for tomorrow."
end
