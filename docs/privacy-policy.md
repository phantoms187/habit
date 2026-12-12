# Privacy Policy

**Habit** (Android package `com.habit.tracker.dwdavis187`)

Effective date: December 11, 2026

Habit is a personal habit-tracking app. This policy describes what the Android app collects, why, and how that information is stored. It is written for the Google Play listing.

## Who we are

Habit is operated by an individual developer. Contact: dwdavis.187@gmail.com.

## What we collect

**Account information.** When you create an account or sign in, we receive your email address and a user identifier from our authentication provider, Clerk. You can sign in with email and password or with Google. We do not receive or store your password. Clerk stores the password and issues the session.

**Authentication tokens.** The app keeps a short-lived session token from Clerk so it can call our API on your behalf. The token identifies your account. It is not used for advertising.

**Habit data you enter.** Everything below is stored only for the signed-in account:

- Tasks and whether they are done
- Notes
- Priorities, exercise logs, and excitement items
- Wake and bed times for a day
- Schedule items (title, times, and category)
- Voice recordings you save (the audio and a name)
- Countdown dates (“days until”)
- Dog activity names
- “Times this month” counters

If you connect Google Calendar, we also store the tokens needed to sync that calendar and the schedule items that sync produces. Connecting a calendar is optional.

## Why we collect it

We use this information only to run the app: to sign you in, to show your habit data on your devices, and to keep that data when you leave and come back. We do not use it for advertising, and we do not build profiles for other products.

## How it is stored

Habit data is stored in a PostgreSQL database on our server, tied to your account. Recordings are stored as audio attached to that account. The Android app talks to a Rails API over HTTPS in production. Session tokens stay on the device for the signed-in session.

## Who we share it with

We do not sell your data. We do not share it with advertisers. We do not use third-party analytics.

We share information only as needed to provide the service:

- **Clerk** processes sign-in (email and password, or Google sign-in) and issues session tokens. Clerk’s handling of that data is covered by [Clerk’s privacy policy](https://clerk.com/legal/privacy).
- **Google**, only if you choose Google sign-in or connect Google Calendar. Google sign-in is handled through Clerk. Calendar sync sends schedule data to the Google Calendar you connect.
- **Infrastructure** that hosts the API and database, solely to store and serve your account.

We may disclose information if the law requires it.

## How long we keep it

We keep your account and habit data while your account exists. If you delete an item in the app, we delete that item from the database. If you ask us to delete your account, we delete the account and the habit data tied to it, including recordings. Clerk may keep its own authentication records under Clerk’s policy. Backups, if any, are overwritten on the normal backup cycle.

## Your choices

You can edit or delete habit entries in the app. You can sign out, which ends the session on that device. You can ask us to delete your account and the data stored with it by emailing dwdavis.187@gmail.com. We will confirm and delete the account data we control.

## Children

Habit is not directed at children under 13, and we do not knowingly collect personal information from children under 13.

## Security

Access to your data requires a signed-in session. The production app uses HTTPS. No method of storage or transmission is perfectly secure.

## Changes

If this policy changes, the updated text will be posted at this same URL with a new effective date. Continued use of the app after that date means you accept the updated policy.

## Contact

Questions, access requests, or deletion requests: dwdavis.187@gmail.com.
