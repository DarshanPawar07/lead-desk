# Incidents

How I worked: I used an AI assistant to review the code and suggest causes and fixes
(see TRANSCRIPT.md). I applied the changes and ran the tests myself.

## 1. Late-night leads missing from the summary
- How I found it: reviewed how `digest.js` builds the start and end of the day.
- Cause: the start time had no offset. Lambda uses UTC by default, so 12:00–5:30 AM IST was skipped.
- Fix: added `+05:30` to the start time.
- Test: `test/digest.test.js`

## 2. "Leads today" drops to zero
- How I found it: compared the counter code with the Lambda notes in the README.
- Cause: the count was held in memory, separately in each copy of the API.
- Fix: count today's (IST) leads from the database.
- Test: `test/stats.test.js`

## 3. Leads list is slow
- How I found it: reviewed the queries run by `GET /api/leads`.
- Cause: up to two extra queries for every lead, each a network round trip.
- Fix: one query, plus an index on `notes.lead_id`.
- Test: `test/list.test.js`

## 4. Manager sees Accounts leads
- How I found it: reviewed `access.js` and every route that reads a lead.
- Cause: managers had no team filter, and the two single-lead routes had no access check.
- Fix: filter managers by team and apply the same rule to all lead routes.
- Test: `test/access.test.js`

## 5. Notes empty after the migration
- How I found it: traced the note text from the API to migration 003.
- Cause: 003 copied rows `WHERE content IS NOT NULL`, which matched none.
- Fix: new migration 004 copies `body` where `content IS NULL`; updated the seed script.
- Test: `test/migrations.test.js`

## 6. Duplicate lead and thank-you message
- How I found it: followed `submission_id` from the form to the database.
- Cause: it was saved but never checked.
- Fix: unique index, save before emailing, and disable Send while sending.
- Test: `test/duplicates.test.js`

## Other fix
`npm test` failed on Node 24, so the script now uses `test/*.test.js`.

## Known limitations (not changed)
- The API trusts the `x-user-id` header, so there is no real login.
- The digest endpoint has no authentication.
- Duplicate leads already in the list are kept.
- A failed thank-you email is logged but not retried.