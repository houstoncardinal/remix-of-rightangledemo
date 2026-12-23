# Supabase setup

The website stores form submissions, support tickets, jobs and applications,
blog posts and media, analytics, rate limits and website review edits in
Supabase once these three steps are done. Until then it keeps using Netlify
storage, so nothing breaks in the meantime.

1. **Add the secret key** (server only, never in the code):
   Supabase › Project Settings › API Keys › Secret keys. Set it as
   `SUPABASE_SERVICE_ROLE_KEY` in `.env` for local development and in
   Netlify › Site configuration › Environment variables for the live site,
   along with `SUPABASE_URL`.
2. **Create the tables:** Supabase › SQL Editor › paste
   [`schema.sql`](./schema.sql) › Run (or ask Lovable to apply that file).
   It's safe to run more than once.
3. **Copy earlier records across:** /admin › Website & SEO › Database ›
   "Copy earlier data into Supabase".

The site switches over within a minute of the tables appearing, without a
redeploy. /admin › Website & SEO › Database shows the current status.

## Security

Every table has Row Level Security turned on (and forced), with no policies
for the public `anon` and `authenticated` roles, so the browser's publishable
key can't read or write anything. Uploaded files sit in the private
`private-files` bucket. Only the website's server, using the secret key, can
reach the data, and every write passes its validation, rate limits and upload
scanning first.

## What's where

| Table              | Holds                                            |
| ------------------ | ------------------------------------------------ |
| `review_edits`     | Edits marked on the site, with page and location |
| `form_submissions` | Contact and service forms                        |
| `support_tickets`  | Admin support tickets                            |
| `jobs`             | Job postings                                     |
| `job_applications` | Applications (résumés are in the bucket)         |
| `blog_posts`       | Blog posts                                       |
| `blog_media`       | Blog image details (images are in the bucket)    |
| `analytics_days`   | One row of site analytics per day                |
| `rate_limits`      | Form spam protection counters                    |
| `app_state`        | Settings, counters and review decisions          |
| `stored_files`     | Details of each file in the bucket               |

Each row keeps the full record in `data` (jsonb), with readable columns
(status, page, email…) generated from it for browsing and export.
