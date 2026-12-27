require "test_helper"

class Api::V1::ScheduleItemsControllerTest < ActionDispatch::IntegrationTest
  setup do
    @date = Date.current.iso8601
  end

  test "creates a regular event by default" do
    stub_clerk_auth! do
      post "/api/v1/schedule_items",
           params: { date: @date, schedule_item: { title: "Meeting", starts_at: "09:00" } },
           headers: auth_header,
           as: :json

      assert_response :created
      assert_equal false, JSON.parse(response.body)["daily_task"]
    end
  end

  test "persists the daily task flag and returns it on the day" do
    stub_clerk_auth! do
      post "/api/v1/schedule_items",
           params: {
             date: @date,
             schedule_item: { title: "Water plants", starts_at: "08:00", daily_task: true }
           },
           headers: auth_header,
           as: :json

      assert_response :created
      body = JSON.parse(response.body)
      assert_equal true, body["daily_task"]
      assert ScheduleItem.find(body["id"]).daily_task

      get "/api/v1/days/#{@date}", headers: auth_header
      assert_response :success
      assert_equal true, JSON.parse(response.body)["schedule_items"].first["daily_task"]
    end
  end

  test "keeps the daily task flag when an update omits it" do
    stub_clerk_auth! do
      day = @clerk_user.days.create!(date: Date.current)
      item = day.schedule_items.create!(title: "Water plants", starts_at: "08:00", daily_task: true)

      patch "/api/v1/schedule_items/#{item.id}",
            params: { schedule_item: { title: "Water ferns" } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal true, JSON.parse(response.body)["daily_task"]

      patch "/api/v1/schedule_items/#{item.id}",
            params: { schedule_item: { daily_task: false } },
            headers: auth_header,
            as: :json
      assert_response :success
      assert_equal false, JSON.parse(response.body)["daily_task"]
    end
  end

  test "enqueues Google pushes only for regular events" do
    stub_clerk_auth! do
      GoogleCalendarConnection.create!(user: @clerk_user, refresh_token: "1//refresh", calendar_id: "primary")

      assert_enqueued_jobs 1, only: GoogleCalendarPushJob do
        post "/api/v1/schedule_items",
             params: { date: @date, schedule_item: { title: "Meeting", starts_at: "09:00" } },
             headers: auth_header,
             as: :json
      end
      assert_response :created
      event_id = JSON.parse(response.body)["id"]
      assert_enqueued_with(job: GoogleCalendarPushJob, args: [ @clerk_user.id, event_id, "create" ])

      assert_enqueued_with(job: GoogleCalendarPushJob, args: [ @clerk_user.id, event_id, "update" ]) do
        patch "/api/v1/schedule_items/#{event_id}",
              params: { schedule_item: { title: "Team meeting" } },
              headers: auth_header,
              as: :json
      end
      assert_response :success

      assert_no_enqueued_jobs only: GoogleCalendarPushJob do
        post "/api/v1/schedule_items",
             params: {
               date: @date,
               schedule_item: { title: "Water plants", starts_at: "08:00", daily_task: true }
             },
             headers: auth_header,
             as: :json
        assert_response :created
        task_id = JSON.parse(response.body)["id"]

        patch "/api/v1/schedule_items/#{task_id}",
              params: { schedule_item: { title: "Water ferns" } },
              headers: auth_header,
              as: :json
        assert_response :success

        patch "/api/v1/schedule_items/#{event_id}",
              params: { schedule_item: { daily_task: true } },
              headers: auth_header,
              as: :json
        assert_response :success
      end

      assert_enqueued_with(job: GoogleCalendarPushJob, args: [ @clerk_user.id, event_id, "update" ]) do
        patch "/api/v1/schedule_items/#{event_id}",
              params: { schedule_item: { daily_task: false } },
              headers: auth_header,
              as: :json
      end
      assert_response :success
    end
  end
end
