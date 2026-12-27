require "test_helper"

module GoogleCalendar
  class PushHabitEventRequestTest < ActiveSupport::TestCase
    setup do
      @prev_id = ENV["GOOGLE_OAUTH_CLIENT_ID"]
      @prev_secret = ENV["GOOGLE_OAUTH_CLIENT_SECRET"]
      @prev_redirect = ENV["GOOGLE_OAUTH_REDIRECT_URI"]
      @prev_tz = ENV["HABIT_DEFAULT_TIME_ZONE"]
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = "test-client-id.apps.googleusercontent.com"
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = "test-client-secret"
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = "http://127.0.0.1:3000/api/v1/google_calendar/callback"
      ENV["HABIT_DEFAULT_TIME_ZONE"] = "America/Los_Angeles"
      Colors.clear_cache!

      @user = User.create!(clerk_user_id: "user_push_#{SecureRandom.hex(4)}")
      @connection = GoogleCalendarConnection.create!(
        user: @user,
        refresh_token: "1//refresh",
        access_token: "ya29.valid",
        access_token_expires_at: 1.hour.from_now,
        calendar_id: "primary"
      )
      @day = @user.days.create!(date: Date.new(2026, 11, 28))
    end

    teardown do
      ENV["GOOGLE_OAUTH_CLIENT_ID"] = @prev_id
      ENV["GOOGLE_OAUTH_CLIENT_SECRET"] = @prev_secret
      ENV["GOOGLE_OAUTH_REDIRECT_URI"] = @prev_redirect
      ENV["HABIT_DEFAULT_TIME_ZONE"] = @prev_tz
      Colors.clear_cache!
    end

    test "create sends one HTTP request and stores the returned event" do
      item = @day.schedule_items.create!(title: "Dog Park", starts_at: "13:00", ends_at: "15:30")
      requests = []
      result = nil
      with_fake_http(requests, [ [ 200, { "id" => "evt_once", "etag" => "\"o1\"" } ] ]) do
        result = PushHabitEvent.call(user: @user, schedule_item: item, action: :create)
      end

      assert_equal [ "POST" ], requests.map(&:method)
      assert_equal :created, result[:status]
      assert_equal "evt_once", item.reload.google_event_id
    end

    test "update sends one HTTP request" do
      item = @day.schedule_items.create!(
        title: "Dog Park", starts_at: "13:00", ends_at: "15:30", google_event_id: "evt_once"
      )
      requests = []
      with_fake_http(requests, [ [ 200, { "id" => "evt_once", "etag" => "\"o2\"" } ] ]) do
        PushHabitEvent.call(user: @user, schedule_item: item, action: :update)
      end

      assert_equal [ "PATCH" ], requests.map(&:method)
      assert_equal "\"o2\"", item.reload.google_etag
    end

    test "retries once after a 401 and then returns" do
      item = @day.schedule_items.create!(title: "Dog Park", starts_at: "13:00", ends_at: "15:30")
      requests = []
      original_refresh = OauthClient.method(:refresh_and_store!)
      OauthClient.define_singleton_method(:refresh_and_store!) do |connection:|
        connection.update!(access_token: "ya29.refreshed")
        connection
      end

      begin
        responses = [
          [ 401, { "error" => { "message" => "Invalid Credentials" } } ],
          [ 200, { "id" => "evt_retry", "etag" => "\"r1\"" } ]
        ]
        with_fake_http(requests, responses) do
          PushHabitEvent.call(user: @user, schedule_item: item, action: :create)
        end
      ensure
        OauthClient.define_singleton_method(:refresh_and_store!, original_refresh)
      end

      assert_equal [ "Bearer ya29.valid", "Bearer ya29.refreshed" ], requests.map { |r| r["Authorization"] }
      assert_equal "evt_retry", item.reload.google_event_id
    end

    test "a stale second push patches the event created by the first" do
      item = @day.schedule_items.create!(title: "Dog Park", starts_at: "13:00", ends_at: "15:30")
      stale = ScheduleItem.find(item.id)
      requests = []
      responses = [
        [ 200, { "id" => "evt_first", "etag" => "\"f1\"" } ],
        [ 200, { "id" => "evt_first", "etag" => "\"f2\"" } ]
      ]
      with_fake_http(requests, responses) do
        PushHabitEvent.call(user: @user, schedule_item: item, action: :create)
        PushHabitEvent.call(user: @user, schedule_item: stale, action: :create)
      end

      assert_equal [ "POST", "PATCH" ], requests.map(&:method)
      assert requests.last.path.end_with?("/evt_first")
      assert_equal "evt_first", item.reload.google_event_id
    end

    private

    # Exercises the real request_json! loop; fails instead of hanging on extra calls.
    def with_fake_http(requests, responses)
      original_start = Net::HTTP.method(:start)
      Net::HTTP.define_singleton_method(:start) do |*_args, **_kwargs, &block|
        http = Object.new
        http.define_singleton_method(:request) do |request|
          code, body = responses[requests.size]
          raise "unexpected extra Google Calendar request: #{request.method} #{request.path}" if code.nil?

          requests << request
          Struct.new(:code, :body).new(code.to_s, JSON.generate(body))
        end
        block.call(http)
      end

      yield
    ensure
      Net::HTTP.define_singleton_method(:start, original_start)
    end
  end
end
