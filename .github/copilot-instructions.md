# AI Coding Agent/CoPilot Guidance — FreeBoyarMatrimony_VS19.11.25

This file is an AI-focused, actionable summary targeted to help automated coding agents and contributors be immediately productive in this repository. Keep this file short (20–50 lines) and strictly focused on project-specific knowledge the AI cannot infer easily.

## Discovery checklist (automate these, in order)
- Search for any of: `*.sln`, `*.csproj`, `package.json`, `pyproject.toml`, `requirements.txt`, `Dockerfile`, `Makefile`, `azure-pipelines.yml`, `.github/workflows/` — these reveal the build/test toolchain.
- If `*.sln` or `*.csproj` found: this is likely .NET — use `dotnet build` / `dotnet test`. If `package.json` found: use `npm` / `pnpm` / `yarn` to run scripts.
- Look for `README.md`, `docs/`, `.env.sample`, or `scripts/` for developer-only setup steps not immediately evident in code.

## Big picture architecture (how to detect)
- If a `src/` or `src/*.*proj` layout exists, treat `src/` as main application code and `tests/` (or `test/`) as unit/integration tests.
- Look for `Api` / `Services` / `Data` / `Web` directories to infer service boundaries. Note: this repo uses Visual Studio naming conventions in examples.
- When multiple projects exist inside a solution (`.sln`), prefer the project with `Startup.cs` or `Program.cs` as the warmest root for runtime behavior.

## Critical developer workflows (commands and examples)
- Build locally (PowerShell):
```
# dotnet-based example
cd <repo-root>
dotnet restore; dotnet build

# node-based example
npm install
npm run build
```
- Run tests (PowerShell examples):
```
# dotnet tests
dotnet test --no-build

# npm/test
npm test
```
- CI clues: check `.github/workflows/*` and `azure-pipelines.yml`. Mirror CI steps locally when reproducing failures.

## Common patterns & conventions (project-specific)
- Use `PascalCase` for .NET class files and `snake_case` only for test fixture files if found.
- When adding migrations or DB changes, look for `Migrations/` folders and `dotnet ef` usage.
- See `*.config` / `appsettings.json` for runtime feature flags; prefer adding environment-specific keys to `.env` rather than directly to config when creating examples.

## Integration points & dependencies
- If a `Dockerfile` or `docker-compose.yml` exists, prefer reproducing integration tests via containers to reduce local-config drift.
- If `Azure` or `AWS` SDK code exists (`Microsoft.Azure.*` or `Amazon.*` packages), search for `KeyVault`, `AppConfig`, `S3`/`BlobStorage` references and treat those as external contracts. Use mock/stub wiring in unit tests.

## Patterns for code changes & commit messages
- Keep small commits that update unit tests alongside behavior changes. When patching integration, include CI-repro steps in PR description.
- Use the repo README (if present) to locate conventional test data fixtures/paths they expect.

## Useful files to reference (examples)
- `src/` — core code
- `tests/` — unit/integration tests
- `Dockerfile` / `docker-compose.yml` — reproduce full-stack scenarios
- `README.md` and `scripts/` — env or setup steps
- `.github/workflows/*` — CI and test matrix

## Quick completion rules for the AI agent
- Always try to run the discovery checklist before changing files; failing to detect the toolchain is the most common error.
- Add tests for new behaviors in the same style as existing tests — copy patterns from `tests/*`.
- When in doubt, add comments referencing the file you were guided by (e.g., "Followed pattern from `src/MyService.cs`").

---

If you want, I can adapt this template with real, repo-specific commands after you add or restore the repository contents; tell me which files/folders are primary. Please also share the CI provider name or `README.md` to integrate exact workflows.

---

## Project-specific notes: FreeBoyarMatrimony (PWA + Express + MongoDB)

	- `frontend/` — Next.js PWA, pages in `/pages`, styles in `/styles`, public assets in `/public`.
	- `backend/` — Express server, routes under `/routes`, models under `/models`.
		- `backend/` — Express server, routes under `/routes`, models under `/models`.
	- `backend/` — Express server, routes under `/routes`, models under `/models`.
	  - Key routes added in Phase 1: `auth.js` (signup/login), `gallery.js` (upload/list/delete), `admin.js` (verify users). See `backend/middleware/auth.js` for JWT middleware.
	- `README.md` — bootstrapping and quick-run commands.
	- Upload API: `POST /api/gallery/upload` (multipart, field `images`), optional `watermark=true` to compress & overlay watermark. `GET /api/gallery` lists image metadata. `GET /api/gallery/:id` serves image (owner only) and `DELETE /api/gallery/:id` removes it.
- Set environment variables in `backend/.env` (not committed). Example (see `.env.example`):
	- `backend/middleware/auth.js` verifies JWT from the Authorization header; all `/api/gallery` routes require it. `backend/routes/admin.js` provides an `POST /api/admin/verify/:id` to set `verified=true` (admin-only).
	- `JWT_SECRET=super-secret-key` — used for JWT generation.

### Security note (important)
- Do NOT commit actual database connection strings or secrets; replace them with placeholders in `.env.example`. If you accidentally expose a credential (e.g., in commits, comments, or issues), rotate the credentials immediately and update repo secrets in GitHub or your CI provider.
### PWA specifics
- `frontend/next.config.js` uses `next-pwa` — service-worker and caching are configured automatically during `next build`.
- `frontend/public/manifest.json` and `public/favicon.ico` are the canonical places for the app icon and PWA metadata.
- Design notes (Phase 1 sign-up UI): use `Glassmorphism` cards (`.glass-card` in `globals.css`) and the color palette:
	- Background gradient: `#0d0d0d` → `#1b1b1b`
	- Text: `#f0f0f0`
	- Accent / CTA gradient: `#7c3aed` → `#a78bfa`

### Image & upload conventions
- Profile: 1 main image and up to 9 gallery images. Backend code uses `multer` to receive files and `sharp` to compress images before storing as Buffers on the user model.
- Size rule: compress images above 500 MB (this threshold is extremely high for usual photos; we normalize to fit DB storage). Consider switching to cloud storage (AWS S3 / GCP Storage) with signed URLs for production.

### Security & secrets
- Never commit `MONGO_URI` or `JWT_SECRET`; add them to GitHub `Secrets` for CI.
- If you must include a DB string in docs for demos, use `mongodb+srv://<username>:<password>@...` placeholders.

### Other noteworthy patterns
- `backend/routes/auth.js` provides basic signup with hashed passwords; follow the same pattern for login and profile endpoints.
	- `backend/scripts/createAdmin.js` is a convenience script to create an admin user for local testing (set `ADMIN_EMAIL`, `ADMIN_PASSWORD` in `.env`).
- Tests: this repo doesn't yet include tests; if you add them, place `backend/tests` and `frontend/__tests__` and use jest with `supertest` for API tests.

---

If you'd like, I can now implement additional pieces (profile gallery endpoints, OTP verification, or admin dashboard pages) — tell me which next step to take and confirm whether you want MongoDB only or a separate Postgres DB for relational data.