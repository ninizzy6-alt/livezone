# LIVEZONE (Phase 1)

## Run

Node 20+:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy

Run `npm run build` to create the static `dist/` directory. The GitHub Actions workflow deploys `dist/` to GitHub Pages on pushes to `main`. In repository Settings > Pages, select **GitHub Actions** as the build and deployment source.

## Test

```bash
npm run typecheck
npm run build
```

The build creates static assets in `dist/`. The Node server provides `/api/matches` and the browser app.

## Launch checklist

This is a runnable Phase 1 demo, not yet a production deployment.

Before public launch:

1. Create a Supabase project and run the app's migration files in order.
2. Configure auth site/redirect URLs and a production SMTP sender.
3. Replace browser localStorage communities, XP and clips with production persistence.
4. Add authentication, reports, blocking, rate limits and account deletion.
5. Add an administrator/moderator workflow and backups.
6. Review the Legal page (`#legal`) for the countries served.
7. Add live sports provider integrations and keys.
8. Confirm provider display rights, monitoring, HTTPS, CAPTCHA and load testing.

Camera access requires localhost or HTTPS. Sports scores currently use clearly labeled demo data; adding API keys alone does not enable live provider integrations.
