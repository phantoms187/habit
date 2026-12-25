require "test_helper"

class HabitFrontendOriginsTest < ActiveSupport::TestCase
  test "cors origins include custom Habit hosts even when env lists only the old Vercel host" do
    origins = HabitFrontendOrigins.cors_origins(
      "http://localhost:5173,https://habit-three-delta.vercel.app"
    )

    assert_includes origins, "https://habit.dwdavis187.dev"
    assert_includes origins, "https://dwdavis187.dev"
    assert_includes origins, "https://habit-three-delta.vercel.app"
  end

  test "cors origins fall back to local defaults plus custom hosts" do
    origins = HabitFrontendOrigins.cors_origins("")

    assert_includes origins, "http://localhost:5173"
    assert_includes origins, "https://habit.dwdavis187.dev"
    assert_includes origins, "https://dwdavis187.dev"
  end

  test "authorized parties stay empty when env is unset" do
    assert_equal [], HabitFrontendOrigins.authorized_parties("")
  end

  test "authorized parties add custom hosts when env is set" do
    parties = HabitFrontendOrigins.authorized_parties(
      "https://habit-three-delta.vercel.app"
    )

    assert_includes parties, "https://habit.dwdavis187.dev"
    assert_includes parties, "https://dwdavis187.dev"
    assert_includes parties, "https://habit-three-delta.vercel.app"
  end
end
