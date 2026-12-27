# Backlog

- Google Calendar push notifications via webhooks as an alternative to the current five-minute polling sync. Webhooks fire the moment a calendar changes instead of polling, but require more setup on the Render side.
- Android support for reusable daily events. The `/api/v1/reusable_events` API exists, but only the web daily schedule uses it.
- Android duration field for events. Only the web event forms can set an event's end time from a duration.
