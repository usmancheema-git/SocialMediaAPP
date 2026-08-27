# socialHub — frontend

React + TypeScript single-page app for the social media project in this repo. Talks
to the Express/MongoDB API in [`../Backend`](../Backend) over REST.

Feed, posts (with images), comments, likes, profiles, follow/unfollow, bio and
avatar editing, password change, account deletion.

> **Read [`AGENTS.md`](AGENTS.md) before changing anything.** It documents the
> backend contract endpoint-by-endpoint (including its quirks and typos), the
> design system, the architecture rules, and which files are off-limits. This
> README is the short version.

---

## Getting started

```bash
npm install
```

Create `frontend/.env`:

```
VITE_Backend_URL=http://localhost:8000/api/v1/
```

The variable name is unusual on purpose — `src/lib/axios.ts` reads
`import.meta.env.VITE_Backend_URL`. Vite only exposes variables prefixed with
`VITE_`. Include the trailing slash; every API path in `src/api/*` is relative.
Match the port and base path your backend actually serves.

Then, with the backend running:

```bash
npm run dev
```

| Script            | What it does                                         |
| ----------------- | ---------------------------------------------------- |
| `npm run dev`     | Vite dev server with HMR                             |
| `npm run build`   | `tsc -b` typecheck, then a production build to `dist` |
| `npm run lint`    | ESLint over the whole project                        |
| `npm run preview` | Serve the built `dist` locally                       |

---

## Stack

- **Vite 8** + **React 19** with the **React Compiler** enabled (via
  `babel-plugin-react-compiler` in `vite.config.ts`) — so `useMemo`/`useCallback`
  are rarely needed by hand.
- **TypeScript** with `verbatimModuleSyntax`, which means type-only imports must
  be written `import type { Foo } from "..."`.
- **Tailwind CSS v4** through `@tailwindcss/vite`. **There is no
  `tailwind.config.js`** — design tokens live in the `@theme` block in
  `src/index.css`, and custom utilities are `@utility` rules in the same file.
- **react-router-dom v7** for routing, **react-hook-form + zod** for forms,
  **axios** for HTTP, **react-toastify** for notifications.
- No state-management library. Server data lives in feature hooks; the only
  global state is the auth session.

## Layout

```
src/
  api/          one module per backend resource — the ONLY place axios is called
  components/
    auth/       route guards
    comments/   comment form, item, list
    layout/     top bar, page header, error boundary, full-page loader
    navigation/ nav links, sidebar, mobile tab bar, username jump
    posts/      post card, composer, actions, modals
    profile/    profile header, stats, follow button, edit modals
    ui/         design-system primitives (Button, Card, Input, Modal, …)
    AuthComponent/  the developer's own login/register forms — see below
  context/      AuthContext + AuthProvider
  hooks/        useAuth, useFeed, useLike, useComments, usePostMutations, …
  layouts/      AppLayout — the signed-in app shell
  lib/          axios instance + interceptors, authSession store, cn()
  pages/        one file per route
  Schemas/      zod schemas
  types/        API response types + normalizers
  utils/        formatting helpers
```

**Data flow is one-directional and layered:**

```
page / component  →  feature hook  →  src/api/*.ts  →  axios instance  →  backend
```

A component never calls axios directly, and a hook never hardcodes a URL. If you
need a new request, add it to the matching `src/api` module first.

## Auth

- The backend's `verifyJWT` middleware reads **only** the `Authorization` header —
  it has no cookie fallback. `src/lib/axios.ts` attaches
  `Authorization: Bearer <token>` on every request.
- The access token is kept in `localStorage` by `src/lib/authSession.ts`, a tiny
  observable store. `AuthProvider` subscribes to it with `useSyncExternalStore`.
- `src/api/auth.api.ts` writes the token into that store as a side effect of a
  successful login/register. That is what makes the post-login redirect work
  without the login form itself knowing about routing: the auth state flips, and
  `PublicOnlyRoute` bounces the now-signed-in user to `/`.
- A `401` on any non-login request clears the session in the axios response
  interceptor; `ProtectedRoute` then redirects. Nothing navigates imperatively
  from the interceptor.

## Design system

"Retro Social / Handmade Neo-Brutalist" — warm paper surfaces on a clay ground,
thick ink borders, hard offset shadows with zero blur, serif display type, mono
for metadata and controls. No glassmorphism, no gradients, no soft floating
shadows, no pill radii.

Every colour, shadow, font and radius is a token in `src/index.css`. Use
`bg-paper`, `border-ink`, `shadow-hard-sm`, `font-display` and so on — **do not
introduce raw hex values in components.** Full rationale, the contrast
constraints (some pairings in this palette fail WCAG AA and must not be used for
body text), and the component recipes are in `AGENTS.md` §12–§14.

## Files that are intentionally left alone

The login and signup screens are the developer's own learning work and are
deliberately **not** refactored or restyled:

- `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`
- `src/components/AuthComponent/LoginUserForm.tsx`, `RegisterUserForm.tsx`
- `src/Schemas/auth.schema.ts`
- `src/components/AuthComponent/General/Spinner.tsx`

They still carry the old theme, and they account for the only outstanding
`tsc`/ESLint diagnostics in the project. Don't "fix" them without being asked —
see `AGENTS.md` §19.

## Backend

Do not modify `../Backend` from frontend work. Reading it to confirm a contract
is encouraged; changing it, or inventing an endpoint that isn't there, is not.
Known backend quirks the frontend has to work around (a `usrname` query
parameter, unpopulated `owner` fields on some responses, inconsistent response
envelopes) are catalogued in `AGENTS.md` §9 and absorbed by the normalizers in
`src/types`.
