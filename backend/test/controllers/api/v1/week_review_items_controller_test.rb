require "test_helper"

class Api::V1::WeekReviewItemsControllerTest < ActionDispatch::IntegrationTest
  test "creates and deletes a review item for a week" do
    stub_clerk_auth! do
      assert_difference -> { WeekReviewItem.count }, 1 do
        post "/api/v1/week_review_items",
             params: { week_start: "2026-12-27", week_review_item: { kind: "big_win", title: "Finished the book" } },
             headers: auth_header,
             as: :json
      end

      assert_response :created
      body = JSON.parse(response.body)
      assert_equal "big_win", body["kind"]
      assert_equal "Finished the book", body["title"]
      assert_equal Date.new(2026, 12, 27), @clerk_user.weeks.sole.week_start

      delete "/api/v1/week_review_items/#{body["id"]}", headers: auth_header
      assert_response :no_content
      assert_not WeekReviewItem.exists?(body["id"])
    end
  end

  test "rejects a blank title or unknown kind" do
    stub_clerk_auth! do
      post "/api/v1/week_review_items",
           params: { week_start: "2026-12-27", week_review_item: { kind: "improvement", title: "" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity

      post "/api/v1/week_review_items",
           params: { week_start: "2026-12-27", week_review_item: { kind: "priority", title: "Nope" } },
           headers: auth_header,
           as: :json
      assert_response :unprocessable_entity
    end
  end

  test "does not delete another user's review item" do
    other = User.create!(clerk_user_id: "user_review_other")
    item = other.weeks.create!(week_start: Date.new(2026, 12, 27))
                .week_review_items.create!(kind: "big_win", title: "Private")

    stub_clerk_auth! do
      delete "/api/v1/week_review_items/#{item.id}", headers: auth_header
    end

    assert_response :not_found
    assert WeekReviewItem.exists?(item.id)
  end
end
