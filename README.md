# Smart Learning DC

Smart Learning DC is a browser-based classroom platform for teachers and students. It brings class organization, teaching resources, live and recorded lessons, assessments, attendance, communications, and student progress into one application.

## What the project includes

### Teacher workspace

The teacher area includes:

- A dashboard and registered class overview.
- Student lists, attendance, and student performance.
- Quizzes, question authoring, publishing, and optional AI-assisted question generation.
- Live class scheduling and recorded-class management.
- Teaching materials, announcements, and a class calendar.
- Teacher profile and account settings, including MFA and account recovery flows.
- A multi-step teacher registration and review flow with teaching modes, grade/stream assignments, subjects, and languages.

Main pages are in [`teacher_content/`](teacher_content/) and [`teacher_registration/`](teacher_registration/). The teacher navigation is defined in [`components/layout.html`](components/layout.html).

### Student workspace

The student area includes:

- Student registration and academic/subject selection.
- A dashboard and subject catalog.
- Live and recorded classes, quizzes, notes, and learning videos.
- Study-time tracking, achievements, announcements, and a calendar.
- Student profile and account settings.

Main pages are in [`student_content/`](student_content/) and [`student_registration/`](student_registration/). The student navigation is defined in [`components/student-layout.html`](components/student-layout.html).

### Public and account pages

- [`landing_page.html`](landing_page.html) is the public product page.
- [`user_role.html`](user_role.html) routes new users toward the teacher or student registration flow.
- [`index.html`](index.html) redirects into the entry flow.
- [`callback.html`](callback.html), [`verify-2fa.html`](verify-2fa.html), and [`confirm-email-update.html`](confirm-email-update.html) support authentication callbacks, MFA verification, and email changes.
- Password recovery pages are in [`teacher_registration/`](teacher_registration/).

### Main workspace pages

Teacher pages include:

- [`teacher_dashboard.html`](teacher_content/teacher_dashboard.html), [`my_classes.html`](teacher_content/my_classes.html), [`students.html`](teacher_content/students.html), and [`attendance.html`](teacher_content/attendance.html).
- [`student_performance.html`](teacher_content/student_performance.html), [`quizzes.html`](teacher_content/quizzes.html), and [`create_quiz.html`](teacher_content/create_quiz.html).
- [`live_classes.html`](teacher_content/live_classes.html), [`create_liveclass.html`](teacher_content/create_liveclass.html), and [`teacher_recorded_classes.html`](teacher_content/teacher_recorded_classes.html).
- [`materials.html`](teacher_content/materials.html), [`announcements.html`](teacher_content/announcements.html), [`create-announcement.html`](teacher_content/create-announcement.html), and [`calendar.html`](teacher_content/calendar.html).
- [`profile.html`](teacher_content/profile.html) and [`settings.html`](teacher_content/settings.html).

Student pages include:

- [`st_dashboard.html`](student_content/st_dashboard.html), [`st_subjects.html`](student_content/st_subjects.html), and [`st_profile.html`](student_content/st_profile.html).
- [`st_live_classes.html`](student_content/st_live_classes.html), [`st_recorded_classes.html`](student_content/st_recorded_classes.html), and [`st_videos.html`](student_content/st_videos.html).
- [`st_quizzes.html`](student_content/st_quizzes.html), [`st_notes.html`](student_content/st_notes.html), and [`st_study_time.html`](student_content/st_study_time.html).
- [`st_achievement.html`](student_content/st_achievement.html), [`st_calendar.html`](student_content/st_calendar.html), and [`st_settings.html`](student_content/st_settings.html).

## Technology

- Static HTML pages with CSS and browser JavaScript; there is no frontend framework or build step.
- Supabase provides authentication, PostgreSQL/Data API access, storage, and Edge Functions.
- Supabase JavaScript is loaded from a CDN by pages that use backend services.
- Supabase Edge Functions are written for the Deno runtime.
- Google Fonts and Font Awesome are loaded from external CDNs on pages that use them.

The shared browser modules are in [`js/`](js/); shared styles are in [`css/`](css/). Examples include the Supabase client, layouts, teacher/student data helpers, subject and calendar services, registration storage, password validation, and feature-specific controllers.

## Repository layout

| Path | Contents |
| --- | --- |
| `landing_page.html`, `user_role.html`, `index.html` | Public entry and role selection |
| `teacher_registration/` | Teacher sign-in, registration, review, and recovery pages |
| `student_registration/` | Student registration and review pages |
| `teacher_content/` | Teacher dashboard and teaching tools |
| `student_content/` | Student learning workspace |
| `components/` | Shared teacher and student navigation layouts |
| `js/` | Shared services, page controllers, auth helpers, and registration logic |
| `css/` | Shared themes, layouts, and feature styles |
| `assets/` | Images and other static assets |
| `sql/` | Feature-specific database setup, policies, migrations, and verification scripts |
| `supabase/migrations/` | Timestamped Supabase database migrations |
| `supabase/functions/` | Supabase Edge Functions and shared function code |
| `supabase/tests/` | Database tests |

## Run the frontend locally

The app is static, but should be served over HTTP rather than opened using a `file://` URL. From the repository root, run:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000/landing_page.html` (or `http://localhost:8000/` to follow the entry redirect). Keep the server running while using the site.

There is no `package.json` or frontend build command. Most pages need a working Supabase project and internet access to load their CDN dependencies.

## Supabase configuration

The shared browser client is initialized by [`js/supabase.js`](js/supabase.js). It supports runtime overrides through `window.__SUPABASE_URL__` and `window.__SUPABASE_PUBLISHABLE_KEY__`. For a deployment-specific configuration, define those values before loading `js/supabase.js`:

```html
<script>
  window.__SUPABASE_URL__ = "https://<project-ref>.supabase.co";
  window.__SUPABASE_PUBLISHABLE_KEY__ = "<publishable-or-anon-key>";
</script>
```

Use only a Supabase publishable/anon key in browser code. **Never place a service-role key or other privileged secret in an HTML page, JavaScript file, or public repository.**

For authentication:

1. Enable the required sign-in providers and email settings in the Supabase project.
2. Set the project Site URL and add the deployed app URLs (and local development URLs) to the Auth redirect allow list.
3. Ensure the configured callback and email-change URLs match the pages in this repository.
4. Configure Row Level Security policies for the tables exposed through the Data API.

The frontend depends on the application schema and policies being present. Subject catalogs, profile data, quizzes, classes, and other features will not work correctly if their corresponding database setup has not been applied.

## Database setup

Database code is maintained in two places:

- `supabase/migrations/` contains ordered, timestamped migrations. Link the Supabase CLI to the intended project and apply these with `supabase db push`.
- `sql/` contains feature-specific SQL scripts, including schema changes, access policies, helper functions, and verification queries. These are not automatically applied by `supabase db push`.

The repository does not provide one universal SQL bootstrap script. Review each script's comments and preconditions, then apply the scripts required by the features being deployed and by the existing database schema. Do not execute verification scripts as setup scripts. Some feature SQL expects tables or types to have been created first.

The Supabase CLI configuration is in [`supabase/config.toml`](supabase/config.toml). It enables local API, database, auth, storage, and migrations. Its configured seed path is `supabase/seed.sql`; add that seed file before relying on seeded local database startup.

## Edge Functions

Functions in `supabase/functions/` provide server-side operations that should not run with elevated privileges in the browser. Feature groups include:

- AI quiz generation (`generate-quiz`).
- Recorded-class upload creation/finalization, playback authorization, and management.
- Profile-photo cleanup and material deletion.
- Account deletion.
- MFA recovery-code generation, verification, regeneration, and completion flows.

Deploy functions with the Supabase CLI after linking the project:

```sh
supabase functions deploy <function-name>
```

Set the secrets required by the deployed functions using the Supabase dashboard or CLI. Depending on the function, the code reads `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, optional `GEMINI_MODEL`, and/or `RECOVERY_CODE_HMAC_SECRET`. Store real values only in Supabase secrets or a secure runtime environment; never commit them.

For functions that handle recorded classes, configure the private `recorded-class-videos` Storage bucket and apply the matching recording migrations and policies before enabling upload or playback.

## Tests

The repository uses Node's built-in test runner for its JavaScript/TypeScript-adjacent unit tests:

```sh
node --test
```

Database tests are under `supabase/tests/` and require a configured Supabase/PostgreSQL test environment. There is no root-level frontend build, lint, or package-manager test script.

## Deployment notes

- Host the repository as a static site while preserving its directory structure; pages use relative links to shared JavaScript, CSS, and assets.
- Configure the browser Supabase URL/key and Auth redirect allow list for the production hostname.
- Apply the database schema, feature SQL, RLS policies, migrations, Storage configuration, and Edge Function secrets required by the enabled features.
- Deploy the Edge Functions used by the app and confirm that their required secrets are set.
- Keep all privileged keys server-side. Do not make private storage buckets public to work around access errors.

## Security and data handling

Authentication and database access are enforced through Supabase Auth and database policies. The browser uses a publishable/anon key; protected operations belong in Edge Functions with server-side secrets. Registration drafts use browser storage during the registration flow, so users should complete registration on a trusted device and deployments should use HTTPS.
