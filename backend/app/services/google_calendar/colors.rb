require "net/http"
require "json"

module GoogleCalendar
  # Classic Google Calendar color palettes (colors.get).
  #
  # The Calendar API always returns the classic palette; Habit UI matches those
  # background hex values. Fetches/caches colors.get when possible; falls back
  # to the documented classic map (palette is stable).
  class Colors
    class Error < StandardError; end
    class ApiError < Error; end

    COLORS_URL = "https://www.googleapis.com/calendar/v3/colors".freeze
    CACHE_KEY = "google_calendar/colors.get".freeze
    CACHE_TTL = 7.days

    # Classic event backgrounds from colors.get (API source of truth).
    CLASSIC_EVENT = {
      "1" => "#A4BDFC",
      "2" => "#7AE7BF",
      "3" => "#DBADFF",
      "4" => "#FF887C",
      "5" => "#FBD75B",
      "6" => "#FFB878",
      "7" => "#46D6DB",
      "8" => "#E1E1E1",
      "9" => "#5484ED",
      "10" => "#51B749",
      "11" => "#DC2127"
    }.freeze

    # Classic calendar backgrounds from colors.get (fallback when CalendarList
    # has colorId but no backgroundColor).
    CLASSIC_CALENDAR = {
      "1" => "#AC725E",
      "2" => "#D06B64",
      "3" => "#F83A22",
      "4" => "#FA573C",
      "5" => "#FF7537",
      "6" => "#FFAD46",
      "7" => "#42D692",
      "8" => "#16A765",
      "9" => "#7BD148",
      "10" => "#B3DC6C",
      "11" => "#FBE983",
      "12" => "#FAD165",
      "13" => "#92E1C0",
      "14" => "#9FE1E7",
      "15" => "#9FC6E8",
      "16" => "#4986E7",
      "17" => "#9A9CFF",
      "18" => "#B99AFF",
      "19" => "#C2C2C2",
      "20" => "#CABDBF",
      "21" => "#CCA6AC",
      "22" => "#F691B2",
      "23" => "#CD74E6",
      "24" => "#A47AE2"
    }.freeze

    HEX = /\A#?[0-9A-Fa-f]{6}\z/

    class << self
      def event_palette(access_token: nil)
        fetched = cached_or_fetch(access_token: access_token)
        fetched[:event].presence || CLASSIC_EVENT
      end

      def calendar_palette(access_token: nil)
        fetched = cached_or_fetch(access_token: access_token)
        fetched[:calendar].presence || CLASSIC_CALENDAR
      end

      # Event colorId → classic background hex (or nil).
      def event_background(color_id, access_token: nil)
        return nil if color_id.blank?

        palette = event_palette(access_token: access_token)
        normalize_hex(palette[color_id.to_s])
      end

      # CalendarListEntry → background hex.
      # Prefer backgroundColor over colorId (official CalendarList semantics).
      def calendar_background(entry, access_token: nil)
        return nil if entry.blank?

        direct = normalize_hex(entry["backgroundColor"] || entry[:backgroundColor])
        return direct if direct

        color_id = entry["colorId"] || entry[:colorId]
        return nil if color_id.blank?

        palette = calendar_palette(access_token: access_token)
        normalize_hex(palette[color_id.to_s])
      end

      # Resolve display background for an event:
      # colorId → event palette; else calendar backgroundColor (or colorId).
      def resolve_event_background(color_id:, calendar_background: nil, access_token: nil)
        from_event = event_background(color_id, access_token: access_token)
        return from_event if from_event

        normalize_hex(calendar_background)
      end

      # Habit hex → nearest classic event colorId (exact match preferred).
      def nearest_event_color_id(hex, access_token: nil)
        target = parse_rgb(hex)
        return nil unless target

        palette = event_palette(access_token: access_token)
        exact = palette.find { |_id, bg| parse_rgb(bg) == target }
        return exact.first if exact

        palette.min_by { |_id, bg| rgb_distance(target, parse_rgb(bg)) }&.first
      end

      def normalize_hex(value)
        raw = value.to_s.strip
        return nil if raw.blank?
        return nil unless raw.match?(HEX)

        "##{raw.delete_prefix('#').upcase}"
      end

      def clear_cache!
        Rails.cache.delete(CACHE_KEY)
      end

      # GET colors.get; returns { event: {id=>bg}, calendar: {id=>bg} }.
      def fetch!(access_token:)
        raise ApiError, "access_token blank" if access_token.blank?

        uri = URI.parse(COLORS_URL)
        response = Net::HTTP.start(
          uri.host,
          uri.port,
          use_ssl: true,
          open_timeout: 10,
          read_timeout: 15
        ) do |http|
          request = Net::HTTP::Get.new(uri)
          request["Authorization"] = "Bearer #{access_token}"
          request["Accept"] = "application/json"
          http.request(request)
        end

        data = parse_json_response!(response)
        {
          event: extract_backgrounds(data["event"]),
          calendar: extract_backgrounds(data["calendar"])
        }
      rescue SocketError, Timeout::Error, Errno::ECONNREFUSED, Errno::EHOSTUNREACH => e
        raise ApiError, "Google colors.get failed (#{e.message})"
      end

      private

      def cached_or_fetch(access_token:)
        cached = Rails.cache.read(CACHE_KEY)
        return cached if cached.is_a?(Hash)

        return { event: CLASSIC_EVENT, calendar: CLASSIC_CALENDAR } if access_token.blank?

        begin
          fetched = fetch!(access_token: access_token)
          payload = {
            event: fetched[:event].presence || CLASSIC_EVENT,
            calendar: fetched[:calendar].presence || CLASSIC_CALENDAR
          }
          Rails.cache.write(CACHE_KEY, payload, expires_in: CACHE_TTL)
          payload
        rescue ApiError => e
          Rails.logger.info("[GoogleCalendar::Colors] colors.get unavailable (#{e.message}); using classic palette")
          { event: CLASSIC_EVENT, calendar: CLASSIC_CALENDAR }
        end
      end

      def extract_backgrounds(section)
        return {} unless section.is_a?(Hash)

        section.each_with_object({}) do |(id, definition), out|
          next unless definition.is_a?(Hash)

          hex = normalize_hex(definition["background"])
          out[id.to_s] = hex if hex
        end
      end

      def parse_json_response!(response)
        raw = response.body.to_s
        data = raw.blank? ? {} : JSON.parse(raw)
        code = response.code.to_i
        unless code.between?(200, 299)
          message = data["error"].is_a?(Hash) ? data.dig("error", "message") : nil
          message ||= data["error_description"].presence || data["error"].presence || "HTTP #{code}"
          raise ApiError, "Google colors.get error: #{message} (#{code})"
        end
        data
      rescue JSON::ParserError
        raise ApiError, "Google colors.get returned invalid JSON (HTTP #{response.code})"
      end

      def parse_rgb(hex)
        normalized = normalize_hex(hex)
        return nil unless normalized

        h = normalized.delete_prefix("#")
        [ h[0, 2].to_i(16), h[2, 2].to_i(16), h[4, 2].to_i(16) ]
      end

      def rgb_distance(a, b)
        return Float::INFINITY if a.nil? || b.nil?

        (a[0] - b[0])**2 + (a[1] - b[1])**2 + (a[2] - b[2])**2
      end
    end
  end
end
