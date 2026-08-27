# AGENTS.md — Social Media Application Frontend

> **Read this file first, in full, at the start of every session.**
> This is the source of truth for the frontend. It describes what actually exists
> in this repository today, the real backend API contract, the design system, and
> the rules an AI agent must follow when changing code here.
>
> If a newer explicit user instruction conflicts with this file, follow the user.
> Then update this file so it stays true.

Last verified against the codebase: **2026-08-26** (after the full frontend
implementation pass — §3 and §25 were rewritten from "what was scaffolded" to
"what is now built").

---

## 1. Project Overview

A MERN + TypeScript social media application. The repository is a monorepo-style
folder with two independent projects:

```
SocialMediaApplication/
├── Backend/          Express + TypeScript + MongoDB (Mongoose) + Cloudinary — ALREADY EXISTS
└── frontend/         Vite + React 19 + TypeScript + Tailwind v4 — THIS PROJECT
```

The frontend is a **client for the existing backend**. The backend is developed
separately and is not owned by frontend sessions.

**Working directory for all frontend work: `frontend/`.**

### Product name

The app is called **"socialHub"** — the name the developer put in `LoginPage.tsx`
/ `RegisterPage.tsx`. It is now also in `index.html`'s `<title>` and in `TopBar`
(rendered as `social` + `Hub` with the `Hub` on a marker highlight). No other
name has been decided; do not invent one, and if the brand changes, change it in
those three places.

---

## 2. Frontend Responsibilities

The frontend is responsible for:

- All UI, layout, routing, and visual design
- Client-side form validation (Zod schemas) — the backend also validates
- Holding the access token and attaching it to authenticated requests
- Mapping backend responses into typed frontend models
- Loading / empty / error / unauthenticated states
- Responsive behaviour and accessibility

The frontend is **not** responsible for:

- Business rules, ownership checks, or authorization (backend enforces these)
- Image upload to Cloudinary (backend does it; frontend sends `multipart/form-data`)
- Changing API shapes to be more convenient

---

## 3. Existing Architecture (what is actually here today)

### 3.1 Tech stack — as installed in `package.json`

| Concern | Choice | Version | Notes |
|---|---|---|---|
| Build tool | Vite | `^8.2.0` | |
| Framework | React | `^19.2.8` | React 19 |
| Compiler | React Compiler | `babel-plugin-react-compiler@^1.0.0` | Enabled in `vite.config.ts` |
| Language | TypeScript | `~6.0.2` | |
| Styling | Tailwind CSS | `^4.3.3` | **v4**, via `@tailwindcss/vite`. See §11. |
| Routing | react-router-dom | `^7.18.2` | |
| Forms | react-hook-form | `^7.85.0` | + `@hookform/resolvers` |
| Validation | zod | `^4.4.3` | **v4** API (`z.email()`, not `z.string().email()`) |
| HTTP | axios | `^1.19.0` | |
| Toasts | react-toastify | `^11.1.0` | |
| Spinners | react-spinners | `^0.17.0` | |
| Lint | ESLint | `^10.8.0` | flat config, `typescript-eslint` recommended |

There is **no** state-management library, **no** data-fetching library
(TanStack Query etc.), **no** test runner, and **no** UI component library.
Do not add any of these without being asked.

### 3.2 Actual directory tree

```
frontend/
├── .env                          VITE_Backend_URL = http://localhost:<port>/api/v1/
├── AGENTS.md                     ← this file
├── README.md                     real project docs (was Vite boilerplate)
├── eslint.config.js
├── index.html                    title: "socialHub — …"
├── vite.config.ts                react() + tailwindcss() + babel(reactCompilerPreset) + @/* alias
├── tsconfig.json / .app.json / .node.json    app config: strict + @/* paths
├── public/
│   ├── favicon.svg
│   └── icons.svg                 UNUSED. Social-BRAND sprite (bluesky, discord…),
│   │                             not a UI icon set — see §12.4
└── src/
    ├── main.tsx                  StrictMode > BrowserRouter > App; imports toastify CSS then index.css
    ├── App.tsx                   route tree (guards + layout route) + <ToastContainer/>
    ├── index.css                 @theme tokens, base layer, @utility textures, toastify overrides
    ├── api/                      the ONLY place endpoint strings live
    │   ├── auth.api.ts           registerUser, loginUser, logoutUser, fetchCurrentUser
    │   ├── user.api.ts           getUserProfile, follow/unfollow, saveBio, changeProfilePic,
    │   │                         changePassword, deleteAccount
    │   ├── post.api.ts           createPost, getFeed, getUserPosts, getPostById,
    │   │                         updatePostContent, deletePost
    │   ├── comment.api.ts        createComment, getPostComments, deleteComment
    │   └── like.api.ts           toggleLike, getPostLikers
    ├── lib/
    │   ├── axios.ts              instance + Bearer request interceptor + error interceptor
    │   ├── authSession.ts        observable session store (see §9.2)
    │   ├── tokenStorage.ts       localStorage read/write, isolated behind one module
    │   └── cn.ts                 className joiner
    ├── types/                    api.ts, user.ts, post.ts, comment.ts, index.ts
    │                             — each exports normalize*() to absorb backend quirks (§8.3)
    ├── Schemas/                  (capital S — see the deviation note in §5)
    │   ├── auth.schema.ts        developer-owned, untouched
    │   ├── post.schema.ts        createPostSchema, editPostSchema, POST_MAX_LENGTH
    │   ├── comment.schema.ts     commentSchema, COMMENT_MAX_LENGTH
    │   └── profile.schema.ts     bioSchema, avatarSchema, changePasswordSchema
    ├── context/
    │   ├── auth-context.ts       createContext only — no component (§9.2)
    │   └── AuthProvider.tsx      subscribes to authSession, bootstraps the session
    ├── hooks/
    │   ├── useAuth.ts            context consumer, throws outside the provider
    │   ├── useFeed.ts            feed list + local patch/remove/prepend mutators
    │   ├── useLike.ts            optimistic like toggle with rollback
    │   ├── useComments.ts        add/remove/canDelete on one post's thread
    │   ├── usePostMutations.ts   create/updateContent/remove + callbacks
    │   ├── useProfile.ts         profile + user posts via Promise.allSettled
    │   └── useFollow.ts          optimistic follow/unfollow
    ├── layouts/
    │   └── AppLayout.tsx         signed-in shell; 3 distinct layouts (mobile/tablet/desktop)
    ├── components/
    │   ├── ui/                   Button, IconButton, Icon, Input, Textarea, Card, Badge,
    │   │                         Avatar, Modal, ConfirmDialog, Spinner, EmptyState,
    │   │                         ErrorState, LoadingState (+Skeleton), Tape, index.ts
    │   ├── layout/               TopBar, PageHeader, FullPageLoader, ErrorBoundary
    │   ├── navigation/           NavLinks, SideNav, MobileTabBar, UserJump
    │   ├── auth/                 ProtectedRoute, PublicOnlyRoute
    │   ├── posts/                PostCard, PostList, PostActions, CreatePostForm,
    │   │                         EditPostModal, LikersModal
    │   ├── comments/             CommentList, CommentItem, CommentForm
    │   ├── profile/              ProfileHeader, ProfileStats, FollowButton,
    │   │                         EditBioModal, ChangeAvatarModal
    │   └── AuthComponent/        DEVELOPER-OWNED, untouched (§19)
    │       ├── LoginUserForm.tsx
    │       ├── RegisterUserForm.tsx
    │       └── General/Spinner.tsx
    ├── pages/                    HomePage, ProfilePage, SettingsPage, NotFoundPage,
    │                             LoginPage + RegisterPage (developer-owned)
    ├── utils/
    │   └── format.ts             relative time, counts, initials
    └── assets/
        └── hero.png              UNUSED but a real project asset — keep
```

Deleted in the implementation pass (reasons in §19): `src/App.css`,
`src/utils/constants.tsx`, `src/assets/react.svg`, `src/assets/vite.svg`.

### 3.3 Current routing

`src/main.tsx` mounts `BrowserRouter`. `src/App.tsx` declares:

| Path | Element | Guard |
|---|---|---|
| `/login` | `LoginPage` | `PublicOnlyRoute` |
| `/register` | `RegisterPage` | `PublicOnlyRoute` |
| `/` | `HomePage` | `ProtectedRoute` → `AppLayout` |
| `/u/:username` | `ProfilePage` | `ProtectedRoute` → `AppLayout` |
| `/settings` | `SettingsPage` | `ProtectedRoute` → `AppLayout` |
| `*` | `NotFoundPage` | none (works signed in or out) |

`AppLayout` is a layout route rendering shared chrome around `<Outlet/>`. The
whole tree is wrapped in `ErrorBoundary` > `AuthProvider`.

**There is deliberately no `/posts/:postId` detail page.** `GET posts/:postid`
returns an unpopulated `owner`, and there is no user-by-id endpoint to resolve it
with, so a detail page could not name the author (§8.5, B-notes in §22).

### 3.4 Current data flow

```
Page (HomePage, ProfilePage, SettingsPage)
        ↓
Feature component (PostCard, CommentForm, FollowButton, …)
        ↓
Hook (useFeed, useLike, useComments, usePostMutations, useProfile, useFollow)
        ↓
src/api/*.api.ts                  (endpoint string, FormData building, response normalising)
        ↓
src/lib/axios.ts                  (baseURL, Bearer header, error normaliser)
        ↓
Express backend
```

The hooks layer that §4 called for now exists. **Exception:** the two
developer-owned auth forms still call `api/auth.api.ts` directly, because they
are out of scope for refactoring (§19/§20.4). That is a known, accepted
deviation — not a pattern to copy.

### 3.5 What is already working

- Vite dev server, Tailwind v4 pipeline, React Compiler build setup.
- **Auth end-to-end:** login/register → token in `localStorage` → Bearer header on
  every request → `AuthProvider` session → guarded routes → logout.
- **Feed:** global post list, create post (text + optional image), edit post
  content, delete own post, all with loading/empty/error states.
- **Engagement:** optimistic like toggle with rollback, liker list modal, inline
  comment thread per post (add + delete own).
- **Profile:** `/u/:username`, own vs other profile, follow/unfollow, follower and
  following counts, bio add/edit, avatar change, that user's posts.
- **Settings:** change password, delete account (both behind `ConfirmDialog`).
- Axios error interceptor flattening every backend error into
  `{ status, message, error }` — original code, kept.
- The design system in `src/index.css` and the `components/ui/` primitives.
- Three genuinely different responsive layouts, not one shrunk desktop.

### 3.6 What is broken or missing right now

These are **facts verified by running the toolchain**, not opinions.

Everything remaining lives in the four developer-owned auth files, which this
implementation pass was instructed not to touch:

- `npm run build` **FAILS**. `tsc -b` reports:
  - `LoginUserForm.tsx(13,10): TS6133 'serverError' is declared but its value is never read`
  - `RegisterUserForm.tsx(11,10): TS6133 'server' is declared but its value is never read`
- `npm run lint` **FAILS** with 6 errors: the 2 unused vars above, 2
  `no-explicit-any` on `catch (error: any)`, and 2 `no-unused-expressions` from
  comma-operator statements in `RegisterUserForm.tsx` lines 26 and 30.
- `/login` and `/register` still use the **black + purple (`#8f0ce7`) theme**,
  which contradicts §12. Left intentionally — the developer reserved these pages
  (§20.4). Everything behind the login is on the retro system.

Product gaps that are **backend-blocked**, not frontend omissions: user search,
notifications, feed pagination, following-only feed, follower/following lists.
See §23.

---

## 4. Target Architecture

Keep the existing `Component → API layer → backend` direction, and insert a
hooks/feature layer. Business logic must not live in JSX.

```
Page (route entry, layout + composition only)
   ↓
Feature component (posts/PostCard, auth/LoginForm, ...)
   ↓
Hook (useLogin, useFeed, useTogglePostLike — owns loading/error/data state)
   ↓
src/api/*.api.ts (endpoint call, request/response typing, FormData building)
   ↓
src/lib/axios.ts (baseURL, auth header, error normalisation)
   ↓
Express backend
```

Rules:

- A component may call a **hook**. A component should not call `api.*` or
  `axios` directly. (Current auth forms violate this; migrate them when
  touching them, don't rewrite them just to comply.)
- An `api/*.api.ts` module is the **only** place endpoint strings appear.
- Types describing backend payloads live in `src/types/`, not inline in components.
- Zod schemas describe **form input**, and live in `src/schemas/`. They are not
  the same thing as backend response types.

---

## 5. Target Directory Structure

Grow into this incrementally. Do **not** create empty folders ahead of need, and
do **not** mass-move existing files in an unrelated feature commit.

```
src/
├── api/            one file per backend resource: auth.api.ts, post.api.ts,
│                   comment.api.ts, like.api.ts, user.api.ts
├── assets/
├── components/
│   ├── ui/         design primitives: Button, Input, Textarea, Card, Badge,
│   │               Avatar, Modal, Spinner, EmptyState, ErrorState, Skeleton
│   ├── layout/     AppShell, Sidebar, TopBar, PageHeader, AuthLayout
│   ├── navigation/ NavLinks, MobileTabBar
│   ├── auth/       LoginForm, RegisterForm, ProtectedRoute
│   ├── posts/      PostCard, PostList, CreatePostForm, PostActions
│   ├── comments/   CommentList, CommentItem, CommentForm
│   └── profile/    ProfileHeader, FollowButton, ProfileStats
├── context/        AuthContext (the only context planned for now)
├── hooks/          useAuth, useLogin, useRegister, useFeed, usePostMutations…
├── layouts/        route-level layout components used with <Outlet/>
├── lib/            axios.ts, tokenStorage.ts, cn.ts (className helper)
├── pages/
│   ├── auth/       LoginPage, RegisterPage
│   ├── home/       HomePage
│   ├── profile/    ProfilePage
│   └── ...
├── schemas/        zod form schemas (lowercase — migrating from `Schemas/`)
├── types/          api.ts (envelopes), user.ts, post.ts, comment.ts
└── utils/          formatDate, pluralize, …
```

### Migration mapping from current → target

| Current | Target | When | Why |
|---|---|---|---|
| `components/AuthComponent/LoginUserForm.tsx` | `components/auth/LoginForm.tsx` | when auth is next touched — **blocked on the developer** | naming consistency; folder is a `PascalCase` singular oddity |
| `components/AuthComponent/RegisterUserForm.tsx` | `components/auth/RegisterForm.tsx` | same | same |
| `components/AuthComponent/General/Spinner.tsx` | `components/ui/Spinner.tsx` | when the auth forms are refactored | ⚠️ `ui/Spinner.tsx` **now exists** and is used everywhere else. The old one survives only because the untouched forms import it. Delete it as part of the auth refactor, not before |
| `Schemas/auth.schema.ts` | `schemas/auth.schema.ts` | with the auth refactor | casing consistency. **Windows is case-insensitive — rename via `git mv` in two steps** (`Schemas` → `Schemas_tmp` → `schemas`) or git will not record it |
| `pages/LoginPage.tsx` | `pages/auth/LoginPage.tsx` | with the auth refactor | grouping |
| ~~`utils/constants.tsx`~~ | deleted | ✅ done | dead + broken (§19) |
| ~~`App.css`~~ | deleted | ✅ done | empty and unimported |
| ~~`assets/react.svg`, `assets/vite.svg`~~ | deleted | ✅ done | Vite template leftovers |

`assets/hero.png` and `public/icons.svg` are unused but are **real project
assets** — do not delete them. `public/icons.svg` was inspected: it is a
social-**brand** sprite (bluesky, discord, …), not a UI icon set, which is why
`components/ui/Icon.tsx` hand-rolls its paths instead (§12.4).

### Accepted deviations from this structure

Three parts of §5 are **not** implemented, each for a stated reason. Do not
"fix" them in an unrelated change:

1. **`src/Schemas/` keeps its capital S.** The target is lowercase `schemas/`,
   but the untouched auth forms import `../../Schemas/auth.schema`, and renaming
   the directory would edit them. New schemas were added to the existing
   capital-S directory rather than creating a second one — one wrong-cased
   directory beats two directories for the same concern. Rename with the auth
   refactor.
2. **Pages are flat in `src/pages/`**, not grouped (`pages/auth/`, `pages/home/`).
   `LoginPage.tsx` and `RegisterPage.tsx` cannot be moved, and splitting the
   remaining four out would leave the grouping half-applied, which is worse than
   consistently flat. Group them all at once during the auth refactor.
3. **`AuthContext` is split across two files** — `context/auth-context.ts`
   (the `createContext` call) and `context/AuthProvider.tsx` (the component).
   Reason in §9.2: ESLint's `react-refresh/only-export-components` is an **error**
   here, and a module exporting both a component and a non-constant value trips
   it. Keep the split.

---

## 6. Component Conventions

- **One component per file**, default-exported, filename `PascalCase.tsx`.
  (Existing files mix `export const X` + `export default X` — e.g.
  `RegisterPage.tsx`. Prefer `export default function X()` for new files;
  don't churn existing ones.)
- Props are typed with an explicit interface/type named `<Component>Props`.
  No `React.FC`.
- A component does **one** thing. If a component both fetches and renders and
  branches on five states, split it.
- **No `any`.** ESLint enforces this. For caught errors use the shared
  `ApiClientError` type (§8), not `catch (e: any)`.
- Presentational components take data via props. Fetching happens in the page or
  in a hook.
- React 19 + React Compiler is enabled: **do not** add `useMemo` /
  `useCallback` / `memo` for performance without a measured reason. The compiler
  handles the common cases.
- Prefer composition over configuration flags. `<Button variant="primary">` is
  fine; `<Button isPrimary isBig hasIcon showBorder>` is not.
- Extract a `ui/` primitive when the same styling pattern appears the **third**
  time — not the first.

---

## 7. Page Conventions

- Pages live in `src/pages/` and are the only components wired into `App.tsx`
  routes. (§5 targets `pages/<area>/<Name>Page.tsx`; they are currently flat for a
  stated reason — see the deviations note in §5. Stay flat until they all move.)
- A page composes layout + feature components. Target: a page file stays under
  ~120 lines. Long JSX blobs in a page are the signal to extract a component.
- Every page that loads data must render all four states explicitly:
  **loading**, **error**, **empty**, **success**.
- Every page gets a `<h1>` (visually the serif display heading, see §14).
- Shared chrome goes in a **layout route** with `<Outlet/>`, not copy-pasted per
  page. Note the current `LoginPage` and `RegisterPage` duplicate an identical
  header block ("Welcome to socialHub" + tagline) — that is the first candidate
  for an `AuthLayout`.

---

## 8. API Integration Rules

### 8.1 Base URL

`.env` (already present, git-ignored):

```
VITE_Backend_URL = http://localhost:3000/api/v1/
```

Consumed in `src/lib/axios.ts` as `import.meta.env.VITE_Backend_URL`.

- Only `VITE_`-prefixed vars are exposed to the client by Vite. The exact
  existing name is `VITE_Backend_URL` (mixed case) — **use it verbatim**.
- The base URL **ends with a slash**, so endpoint paths in `api/*.api.ts` must
  be **relative with no leading slash**: `'users/auth/login'`, not
  `'/users/auth/login'`. A leading slash discards the `/api/v1/` prefix.
- If you add a new env var, also document it here.

### 8.2 The axios instance

`src/lib/axios.ts` — keep the existing response interceptor. It normalises every
failure to:

```ts
{ status: number | undefined, message: string, error: unknown[] }
```

Define and export this shape so nothing needs `any`:

```ts
export interface ApiClientError {
  status?: number;
  message: string;
  error: unknown[];
}
```

### 8.3 Response envelopes — the backend is inconsistent

Most endpoints wrap in `ApiResponse`:

```ts
{ statusCode: number, success: boolean, data: T, message?: string }
```

But `POST users/auth/login`, `POST users/auth/logout`, and
`DELETE comments/comments/:commentId` return **bare** objects with no
`statusCode`/`data` wrapper.

Several `data` payloads are also wrapped again in a pointless key —
`createPost` returns `data: { msg: post }`, `getAllPostsForHome` returns
`data: { msg: posts[] }`.

**Rule:** unwrapping happens **once**, in the `api/*.api.ts` function, which
returns a clean typed frontend model. Never let `.data.data.msg` reach a
component. Do not "fix" the backend to be consistent — adapt in the API layer.

### 8.4 Required state handling

Every data call must handle: loading, success, empty result, `4xx` API error,
`401` auth error (→ clear session, redirect to `/login`), and network error
(no `response`, `status` is `undefined`).

### 8.5 Full verified endpoint reference

Base: `http://localhost:3000/api/v1/`
Auth column: **Yes** = requires `Authorization: Bearer <accessToken>` (§9).

#### Users — `users/`

| Method | Path | Auth | Body / Params | Notes |
|---|---|---|---|---|
| POST | `users/auth/register` | No | `multipart/form-data`: `username`, `email`, `password`, optional file field **`profilePic`** | 201, `data: { success, user }`. `user` includes the hashed password — never render it. |
| POST | `users/auth/login` | No | JSON: `password` + **either** `username` **or** `email` | Returns **bare** `{ success, user, accessToken }`. Also sets `accessToken`/`refreshToken` cookies. **No `message` field.** |
| POST | `users/auth/logout` | Yes | — | Bare `{ success, message }`, clears cookies |
| POST | `users/auth/accessrefreshtoken` | No (uses refresh cookie) | — | Reads `refreshToken` **cookie** (or `Authorization` header). Returns `data: { refreshToken, accesstoken }` — note the lowercase `t` in `accesstoken`. |
| GET | `users/account/me` | Yes | — | `data: user` — use for session bootstrap |
| DELETE | `users/account/delete-account` | Yes | — | |
| POST | `users/account/change-Password` | Yes | JSON: `oldPassword`, `newPassword` | **Capital `P` in the path.** |
| POST | `users/account/add-bio` | Yes | JSON: `newBio` | |
| PATCH | `users/account/change-bio` | Yes | JSON: `updatedbio` | field name is all-lowercase |
| PATCH | `users/account/change-ProfilePic` | Yes | `multipart/form-data` file field `profilePic` | **Capital `P` twice.** Middleware order is `upload` before `verifyJWT`. |
| GET | `users/account/get-user-profile-data/:username` | Yes | — | Returns `usrname` (typo), `email`, `bio`, `postCount`, `followersCount`, `followingCount`. See §22. |
| POST | `users/account/follow/:username` | Yes | — | `data: null`, message names the user |
| POST | `users/account/unfollow/:username` | Yes | — | |

#### Posts — `posts/` (whole router is behind `verifyJWT`)

| Method | Path | Body / Params | Notes |
|---|---|---|---|
| POST | `posts/create-post` | `multipart/form-data`: `content` (required) + optional file field **`image`** | 201, `data: { msg: post }` |
| GET | `posts/all-posts` | — | Home feed. `data: { msg: post[] }`. **Not filtered by following — returns all posts, newest first.** Each post has joined `owner`, shaped `comments[]`, `commentsCount`, `likeCount`, and the raw `likes[]` array of user ids. No pagination. |
| GET | `posts/users-posts/:username` | — | `data: post[]` (flat array, no `msg` wrapper). Fields: `content`, `image`, `video`, `createdAt`, `commentCount` (**singular here vs `commentsCount` on the feed**), `likeCount`, `likes`, `comments`, `owner`. |
| GET | `posts/:postid` | — | `data: { msg: post }`. Raw document — `owner` is an id, not populated. |
| PATCH | `posts/update-post-content/:postid` | JSON: `content` | Owner only. `data: post` |
| DELETE | `posts/delete-post/:postid` | — | `data: null` |

Route order note: `posts/:postid` is registered last, so the literal paths above
win. Don't reorder assumptions.

#### Comments — `comments/`

| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| POST | `comments/comments/:postId` | Yes | JSON: `comment` | Doubled `comments/comments` segment is intentional in the backend. 201, `data: createdComment` |
| GET | `comments/all/:postId` | Yes | — | `data: comment[]`. **`commentedBy` is a raw ObjectId — not populated.** To show author name/avatar, use the shaped `comments[]` from the feed/profile aggregation instead. |
| DELETE | `comments/comments/:commentId` | Yes | — | Bare `{ success, message }`. Author only; returns **403** otherwise. Same path pattern as the POST above, different method. |

#### Likes — `likes/`

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `likes/post/:postId/toggle-like` | Yes | Toggles. `data: null`, message is `"you like the post"` / `"you unliked the post"`. **The message is unreliable — see §22. Do not derive like state from it.** |
| GET | `likes/post/:postId` | Yes | `data: [{ likedUsers: [{ _id, username, profileImage }] }]` — an **array wrapping** an object. Unwrap `data[0].likedUsers` in the API layer. |

**Determining "did I like this post":** check whether the current user's `_id`
is in the post's `likes[]` array from the feed response. Do not rely on the
toggle response.

### 8.6 Endpoint rules for agents

- **Never invent an endpoint.** If a needed capability is not in §8.5, stop and
  tell the user the backend does not support it. Do not add a backend route.
- Not supported by the backend today (do not fake them): user search,
  notifications, feed pagination/cursors, following-only feed, post/comment
  edit history, comment likes, nested replies, unread counts.
- Backend field naming is inconsistent (`profilePic` on the User model vs
  `profileImage` in several aggregations vs `commentCount`/`commentsCount`).
  Absorb this in the API layer and make frontend types consistent. Treat
  avatar/profile-image fields as **optional** and always render an initials
  fallback.

---

## 9. Authentication Architecture

### 9.1 ⚠️ THE CRITICAL FINDING (now fixed — keep it fixed)

**The backend authenticates with a Bearer header. Cookies alone do not work.**

`Backend/src/middlewares/Jwt.middleware.ts` does only this:

```ts
const authHeader = req.headers.authorization;      // no cookie fallback
if (!authHeader) return res.status(401)...
const token = authHeader.split(" ")[1];            // expects "Bearer <token>"
```

The login endpoint does set `accessToken`/`refreshToken` cookies, but `verifyJWT`
never reads cookies — so the cookies are useless for protected routes.

**This is now handled** by a request interceptor in `src/lib/axios.ts` that reads
`authSession.getToken()` and sets `Authorization: Bearer <token>`. Do not remove
it, and do not "simplify" auth back to cookies.

`withCredentials: true` stays anyway — `POST users/auth/accessrefreshtoken` reads
the `refreshToken` **cookie**, so refresh depends on it.

### 9.2 The auth flow as built

```
Login / register form (developer-owned, unchanged)
  → api/auth.api.ts  →  POST users/auth/login  →  { success, user, accessToken }
  → authSession.start(token, user)      ← SIDE EFFECT, this is the key step
  → AuthProvider re-renders (useSyncExternalStore)
  → PublicOnlyRoute sees an authenticated user and redirects to "/"

Every request
  → axios request interceptor attaches Authorization: Bearer <token>

App boot (token present in localStorage)
  → AuthProvider: isBootstrapping = true, render <FullPageLoader/>
  → GET users/account/me → authSession.setUser(...)
  → on 401 the response interceptor has already called authSession.end();
    ProtectedRoute then redirects to /login

401 on any non-login request
  → response interceptor calls authSession.end()
  → ProtectedRoute redirects. Nothing navigates imperatively from the interceptor —
    that fights React Router and can loop.

Logout
  → POST users/auth/logout, then clear the local session in a `finally` so a failed
    request still signs the user out locally
```

**Why the session lives in an external store (`src/lib/authSession.ts`) rather
than in React state:** the login/register forms are the developer's territory and
must not be modified (§20.4). They call `loginUser()` and discard the result, so
they cannot themselves push a token into a context. `auth.api.ts` therefore writes
into `authSession` as a side effect, and `AuthProvider` subscribes with
`useSyncExternalStore`. The post-login redirect is a *consequence* of the auth
state flipping plus `PublicOnlyRoute` — no form code was needed.

`authSession` holds one frozen snapshot object and only replaces it when a value
actually changed. `useSyncExternalStore` compares snapshots by reference, so
returning a fresh object per read would loop forever.

**Not implemented: the automatic refresh-and-retry on 401.** A 401 ends the
session outright. `POST users/auth/accessrefreshtoken` exists and returns
`data.accesstoken` (lowercase `t`, B17) if this is wanted later; it needs a
single-flight queue so concurrent 401s don't each fire a refresh.

**File split, and why:** `context/auth-context.ts` holds only
`createContext(...)`; `context/AuthProvider.tsx` holds only the component;
`hooks/useAuth.ts` holds the consumer and throws a clear error when used outside
the provider. ESLint here uses `reactRefresh.configs.vite`, which makes
`react-refresh/only-export-components` an **error** — a module that exports both a
component and a non-constant value fails lint. Keep them separate.

### 9.3 Token storage — decided

**`localStorage`, by the user's explicit choice.** Accepted trade-off: it survives
a refresh and keeps the flow simple, at the cost of being XSS-readable.

All reads/writes go through `src/lib/tokenStorage.ts` (token + a cached user
object), which is the only module that knows the storage medium. Moving to
in-memory or `sessionStorage` later is a one-file change. Nothing else in the app
may touch `localStorage` directly.

### 9.4 Route protection

`components/auth/ProtectedRoute.tsx`: while the session is resolving it renders
`<FullPageLoader/>` — it does **not** redirect early, which would flash the login
page on every refresh. If unauthenticated it renders
`<Navigate to="/login" replace state={{ from: location }}/>`, preserving the
attempted location. `components/auth/PublicOnlyRoute.tsx` mirrors it so a
signed-in user hitting `/login` lands on `/`; that is also the mechanism behind
the post-login redirect (§9.2).

`/` (feed), `/u/:username`, and `/settings` are protected. `/login` and
`/register` are public-only. `*` (404) is outside both.

### 9.5 Existing auth code — keep this

`loginUser()` in `api/auth.api.ts` correctly splits the single `identifier`
field into `{ email }` or `{ username }` based on `@`, because the backend
expects those separate keys. **Preserve this behaviour** — it matches
`userLoginService(username, email, password)`.

`auth.api.ts` was rewritten in the implementation pass (Bearer session side
effect, `logoutUser`, `fetchCurrentUser`, the `multipart` header fix, the removal
of a `console.log` that printed the password, and a synthesised `message` so the
untouched form's `toast.success(response.message)` stops reading `undefined`) —
but the identifier split survived unchanged, and the request/response contract
with the backend was not altered.

---

## 10. State Management Rules

- **No state library.** No Redux, Zustand, Jotai, or MobX unless the user asks.
- **No data-fetching library** for now. If polling/caching/invalidation pain
  becomes real, propose TanStack Query to the user — don't install it silently.
- `useState` / `useReducer` for local UI state (form state is react-hook-form's job).
- **Context is for `AuthContext` only** right now: current user, token, `login`,
  `logout`, `isLoading`. Anything else needs a justification stated to the user.
- Server data lives in the hook that fetched it. Lift it only when a second
  consumer genuinely exists.
- Cross-page freshness: after a mutation, refetch the affected list from its
  hook. Optimistic updates are fine for like-toggle (cheap, idempotent-ish) but
  must roll back on error.

---

## 11. Tailwind Rules

### 11.1 This project uses Tailwind CSS **v4**

**There is no `tailwind.config.js`, and there must not be one.** Tailwind v4 is
configured in CSS. The entire setup is:

- `vite.config.ts` → `tailwindcss()` plugin from `@tailwindcss/vite`
- `src/index.css` → `@import "tailwindcss";` followed by `@theme`, `@layer base`,
  and `@utility` blocks (§12.2 / §12.2b)

Design tokens are declared with the `@theme` directive in `src/index.css`
(see §12.2). Do **not** reach for a JS config file, and do **not** use
`@tailwind base/components/utilities` (that is v3 syntax).

### 11.2 Utility usage

- Tailwind utilities are the primary styling mechanism. Custom CSS is a last resort.
- Arbitrary values **are** part of this design system and are welcome for hard
  shadows, rotations, and one-off offsets: `shadow-[6px_6px_0px_#3d2618]`,
  `rotate-[-1deg]`.
- **Colors must come from theme tokens, not arbitrary hex.** Write
  `border-ink` / `bg-paper`, not `border-[#3d2618]` / `bg-[#fff4d6]`. The one
  exception is inside a `shadow-[...]` arbitrary value where the token can't be
  interpolated — prefer the `shadow-hard*` tokens from §12.2 instead.
- If a `className` exceeds roughly 12 utilities **and** repeats, extract a
  `ui/` component. Do not solve it with `@apply` soup.
- Use the `cn()` helper in `src/lib/cn.ts` (a template-literal join — no `clsx`
  dependency) for conditional classes. Do not build className strings with nested
  ternaries inline.
- Mobile-first: unprefixed = mobile, then `sm:` `md:` `lg:`. The existing auth
  pages apply padding/gap **only** at `md:` — so mobile has no spacing at all.
  That is a bug to fix, not a pattern to copy.

---

## 12. Design System — "Retro Social / Handmade Neo-Brutalist"

The app should feel like a warm, handmade paper notebook / zine — printed,
physical, slightly imperfect — not a SaaS dashboard.

### 12.1 Hard rules

**Do:** cream/paper surfaces on a warm clay background · thick dark borders ·
hard offset shadows with zero blur · serif display headings · monospace
metadata and controls · occasional slight rotation · dashed dividers ·
sticker/tape/washi decorative accents · visible strong hierarchy.

**Never:** blue/purple gradients · glassmorphism or backdrop blur · soft glowing
or floating shadows (`shadow-lg`, `shadow-xl`) · fully rounded pill-everything ·
sterile minimal white-on-white · generic SaaS sidebar-and-card dashboards ·
`rounded-3xl` on everything.

> `LoginPage`/`RegisterPage`/the auth forms **still** use black `#000000` +
> purple `#8f0ce7` + `rounded-2xl`. This is the **old** look and is explicitly
> superseded — but those files are the developer's territory (§19/§20.4) and were
> left untouched on purpose, so `/login` and `/register` remain visually
> off-brand while everything behind the login is on the retro system. Re-skin
> them when the user asks; the form *logic* is fine either way.

### 12.2 Tokens — they live in `src/index.css`

**This block now exists.** `src/index.css` is the single source of truth for
colour, shadow, type and radius. Read from tokens everywhere; never hardcode hex
in a component.

```css
@import "tailwindcss";

@theme {
  /* ---- surfaces & ink ---- */
  --color-clay:         #b87545;  /* app background */
  --color-ink:          #3d2618;  /* borders, shadows, primary text */
  --color-paper:        #fff4d6;  /* cards, panels */
  --color-paper-light:  #fff9e8;  /* inputs, raised/inner surfaces */

  /* ---- accents ---- */
  --color-marker:       #f4c542;  /* yellow — highlights, active state, tape */
  --color-flag:         #e07832;  /* orange — primary action */
  --color-flag-soft:    #d89a62;  /* light orange — hover/secondary fill */

  /* ---- browns ---- */
  --color-bark:         #7b3f20;  /* secondary brown */
  --color-bark-muted:   #95613d;  /* muted brown — borders on paper, dividers */
  --color-bark-text:    #70462d;  /* body/secondary text on paper */

  /* ---- status (ADDED to the user's palette — see below) ---- */
  --color-brick:        #a8341f;  /* destructive / error */
  --color-moss:         #5f7a3d;  /* success / confirmed */

  /* ---- hard offset shadows (no blur, ever) ---- */
  --shadow-hard-xs:     2px 2px 0px var(--color-ink);
  --shadow-hard-sm:     4px 4px 0px var(--color-ink);
  --shadow-hard:        6px 6px 0px var(--color-ink);
  --shadow-hard-lg:     8px 8px 0px var(--color-ink);
  --shadow-hard-inset:  inset 3px 3px 0px rgba(61, 38, 24, 0.14);

  /* ---- type ---- */
  --font-display: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  --font-body:    ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono:    ui-monospace, "Cascadia Mono", "Courier New", monospace;

  /* ---- radii — printed paper, not pills ---- */
  --radius-paper: 3px;
}
```

Usage: `bg-clay`, `bg-paper`, `border-ink`, `text-bark-text`, `bg-flag`,
`shadow-hard-sm`, `rounded-paper`, `font-display`, `font-mono`.

`--shadow-hard-inset` is the *pressed-in* counterpart used on input surfaces, so a
field reads as a hole in the paper rather than a raised card. It is the one shadow
in the system that is not a hard outer offset.

**Token names are semantic on purpose** (`clay`, `ink`, `paper`, `marker`,
`flag`) so a palette tweak doesn't rename every class. The hex values are
exactly the palette the user specified:

| Role | Token | Hex |
|---|---|---|
| Background | `clay` | `#b87545` |
| Dark | `ink` | `#3d2618` |
| Paper | `paper` | `#fff4d6` |
| Light paper | `paper-light` | `#fff9e8` |
| Yellow | `marker` | `#f4c542` |
| Orange | `flag` | `#e07832` |
| Light orange | `flag-soft` | `#d89a62` |
| Secondary brown | `bark` | `#7b3f20` |
| Muted brown | `bark-muted` | `#95613d` |
| Text brown | `bark-text` | `#70462d` |

**Two tokens were added beyond the user's palette**, because destructive and
success states could not be expressed without them and nothing in the ten given
colours could carry "delete this permanently":

| Role | Token | Hex | Used for |
|---|---|---|---|
| Destructive / error | `brick` | `#a8341f` | delete buttons, `ErrorState`, validation errors, over-budget counters |
| Success / confirmed | `moss` | `#5f7a3d` | success toasts, confirmed states |

Both are deliberately earthy so they sit inside the palette instead of shouting
like `red-500`/`green-500`. Beyond these, do **not** introduce a new colour on a
single page — add it as a token here and record it in this table.

### 12.2b Base layer and custom utilities

Also in `src/index.css`, and part of the system:

- **`body`** carries the clay ground plus a 16px halftone dot pattern drawn with a
  `radial-gradient` — the printed-paper feel with no image request.
- **`:focus-visible`** gets a global `3px solid ink` outline with a 2px offset.
  Components may restyle it, but nothing may end up with no visible focus (§18).
- **`::selection`** is marker yellow on ink.
- **Scrollbars** are bordered chunky bark blocks, matching the border language.
- **`prefers-reduced-motion`** kills animation and transition durations globally.
- **`@utility texture-ruled`** — notebook rule lines, for paper surfaces holding
  written content.
- **`@utility texture-grid`** — graph-paper grid, for composer/input surfaces.
- **`@utility edge-torn`** — torn bottom edge via a CSS mask, works over any
  background.
- **react-toastify overrides** at the end of the file: flat paper surface, 2px ink
  border, hard offset shadow, and a coloured 8px left spine per variant instead of
  tinting the whole toast. The library stylesheet is imported *before* `index.css`
  in `main.tsx` so these win. `main.tsx` importing
  `react-toastify/ReactToastify.css` at all is a fix — it was never imported, so
  toasts had been rendering unstyled.

### 12.3 Web fonts

**None are installed.** The `--font-display` / `--font-mono` stacks above are
deliberately system-only so the aesthetic works today with zero network cost.
If the user wants real retro faces, propose specific families and add them via
`<link>` in `index.html` or `@font-face` — and keep it to **at most three**
families total.

### 12.4 Icons — hand-rolled, no dependency

`public/icons.svg` was inspected before any icon decision: it is a sprite of
**social-brand** logos (bluesky, discord, …) with `<symbol id="…">` entries, not a
UI icon set. It contains nothing usable for feed/like/comment/profile chrome.

So `components/ui/Icon.tsx` declares the handful of paths this app needs and
renders them inline as a single `<svg>` with `strokeWidth` matched to the border
language. **Do not install an icon package** (§20.2). To add an icon, add a path
to `Icon.tsx`'s map. Icons are decorative by default and get `aria-hidden`; when
an icon is the only content of a control, the control carries the `aria-label`
(§18).

---

## 13. Color Palette

See §12.2. Summary of intent:

- Page background: `bg-clay` (`#b87545`).
- Content sits on `bg-paper` / `bg-paper-light` panels with `border-ink`.
- Primary action: `bg-flag` (orange) + **`text-ink`** + `border-ink` + hard shadow.
- Secondary action: `bg-paper-light` + `border-ink` + `text-ink`.
- Active/selected/highlight: `bg-marker` (yellow).
- Body text on paper: `text-bark-text`; headings: `text-ink`; metadata: `text-bark-muted`.
- Dividers: `border-dashed border-bark-muted`.

**Measured contrast constraints in this palette** — these were calculated, not
eyeballed, and they are the reason for some counter-intuitive choices:

| Pairing | Ratio | Verdict |
|---|---|---|
| `paper-light` on `flag` | 2.91:1 | ❌ fails even AA-large. **Do not put light text on the orange button** — this is why the primary button is `bg-flag text-ink` |
| `ink` on `flag` | 4.60:1 | ✅ AA for normal text |
| `ink` on `paper` / `paper-light` | ~11:1 | ✅ everywhere |
| `bark-text` on `paper` | ~6.4:1 | ✅ body copy |
| `bark-muted` on `paper` | ~4.7:1 | ✅ ≥14px metadata only |
| `ink` on `clay` | 3.78:1 | ⚠️ **large/display text only** |
| `paper` on `clay` | 3.40:1 | ⚠️ large/display text only |

Practical rule: **nothing smaller than ~19px sits directly on the clay
background.** All body copy lives on a paper surface. If you find yourself
writing small text straight onto `bg-clay`, put it on a card instead.

---

## 14. Typography

Three roles, three families, no more:

| Role | Token | Use for |
|---|---|---|
| Display / editorial | `font-display` (serif) | `h1`–`h3`, app name, usernames on profiles, page titles, quotes |
| Technical / UI | `font-mono` | buttons, labels, form hints, timestamps, counts, badges, nav items, tags |
| Reading | `font-body` (sans) | post bodies, comments, bios — anything user-generated and long |

Conventions:

- Monospace UI text is often `uppercase` + `tracking-wide` + `text-xs`/`text-sm`.
  Use sparingly — never uppercase a full sentence of user content.
- Serif headings can be `font-bold` and generously sized; they are the primary
  hierarchy signal, not color.
- Never set a heading in mono and body copy in serif. That inverts the system.

---

## 15. Border & Shadow Rules

**Borders** (identity — do not remove them to look "modern"):

| Weight | Class | Use |
|---|---|---|
| 2px | `border-2 border-ink` | default: buttons, inputs, badges, avatars, small cards |
| 4px | `border-4 border-ink` | major containers: post cards, modals, page panels, nav bar |
| dashed | `border-2 border-dashed border-bark-muted` | dividers, empty states, drop zones, "add" placeholders |

**Shadows** — hard offset, zero blur, always `ink`:

| Token | Use |
|---|---|
| `shadow-hard-xs` (2px) | badges, chips, small toggles |
| `shadow-hard-sm` (4px) | buttons, inputs, avatars, comment cards |
| `shadow-hard` (6px) | post cards, panels, sidebars |
| `shadow-hard-lg` (8px) | modals, hero blocks, the primary card on a page |

Interaction pattern — "press into the page" instead of fading:

```
rest    shadow-hard-sm
hover   -translate-x-[1px] -translate-y-[1px] shadow-hard   (lifts)
active  translate-x-[2px] translate-y-[2px] shadow-hard-xs  (presses)
```

Add `transition-all duration-100` — fast and mechanical, not easing-heavy.

**Radius:** small and consistent. `rounded-none` or `rounded-sm`/`rounded-md`.
Never `rounded-2xl`/`rounded-3xl` on containers. Avatars may be `rounded-full`
with `border-2 border-ink`.

---

## 16. Rotation & Imperfection

- Allowed values: `rotate-[-2deg]`, `rotate-[-1deg]`, `rotate-[1deg]`,
  `rotate-2`, `rotate-3`.
- **Rotate:** stickers, tape strips, badges, decorative labels, empty-state
  illustrations, the occasional post card, an "active" pinned item.
- **Never rotate:** inputs, buttons, nav bars, dropdowns, modals, anything the
  user must click accurately or read while typing.
- Alternate signs across a list (`-1deg`, `+1deg`) rather than rotating every
  card the same way. Cap it at roughly **1 in 4** items or it stops reading as
  handmade and starts reading as broken.
- Rotated elements need margin — rotation increases the bounding box and will
  clip inside `overflow-hidden` parents.
- Respect `motion-reduce:` for anything animated; static rotation is fine.

---

## 17. Responsive Design Rules

Breakpoints: base (mobile, <640) → `sm:` 640 → `md:` 768 → `lg:` 1024 → `xl:` 1280.

- **Mobile-first, always.** Write base styles for the small screen, then add
  `md:`/`lg:`. Do not write desktop styles and shrink them.
- Existing auth pages put all spacing behind `md:` — mobile gets none. Fix that
  pattern when re-skinning; never repeat it.
- Feed layout: single column on mobile → optional left nav + feed at `md:` →
  three-column (nav / feed / rail) only at `lg:`+ if the content justifies it.
- Navigation: bottom tab bar or a drawer on mobile; persistent sidebar or top
  bar on desktop.
- Shadow and border weights should **step down** on mobile — an 8px hard shadow
  on a 360px-wide screen eats real space. Use `shadow-hard-sm md:shadow-hard`.
- Touch targets ≥ 44×44px. Mono `text-xs` labels must not become tap targets on
  their own.
- Test at 360px, 768px, and 1280px before calling a page done.

---

## 18. Accessibility Rules

- Semantic HTML: `header`/`nav`/`main`/`article`/`section`/`footer`. One `h1`
  per page, no skipped heading levels.
- Every input has a real `<label htmlFor>` (or `aria-label` when visually
  impossible). Current auth forms use bare `<label>` with no `htmlFor` — fix
  when touched.
- Validation errors: `aria-invalid` on the field plus `aria-describedby`
  pointing at the error node, and the error container is `role="alert"`.
- Only `<button>` for actions, only `<a>`/`<Link>` for navigation. Never a
  clickable `<div>`.
- **Focus must be visible and on-brand:** `focus-visible:outline-none
  focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2
  focus-visible:ring-offset-paper`. Never `outline-none` with no replacement.
- Icon-only controls (like, comment, more) need an `aria-label`, and toggles
  need `aria-pressed`.
- Meaningful images get real `alt`; decorative stickers/tape get `alt=""` or
  `aria-hidden="true"`.
- Modals: focus trap, `Escape` to close, restore focus to the trigger,
  `role="dialog"` + `aria-modal="true"`.
- Live regions for async feedback. `react-toastify` handles this, but errors
  must also be visible inline — a toast alone is not accessible enough for a
  form failure.
- Never rely on color alone (e.g. like state must change icon/fill/label, not
  just hue).

---

## 19. Existing Frontend Preservation Rules

The existing code is valuable. Default to **keep and refactor**, not replace.

**Preserved as-is (verified — this is what the implementation pass actually kept):**
- `src/lib/axios.ts` error interceptor — the normalisation is good. A request
  interceptor was *added* next to it; the error handling was not rewritten.
- The `identifier` → `{username|email}` split in `loginUser()`.
- `src/Schemas/auth.schema.ts` in full, including the `FileList` refinements for
  profile-picture type/count. The new schemas were modelled on it.
- react-hook-form + Zod as the form stack; react-toastify as the toast layer.
- `assets/hero.png`, `public/icons.svg`, `public/favicon.svg` — real assets.
- The `main.tsx` → `BrowserRouter` → `App` → `Routes` structure.
- **All four developer-owned auth files, byte for byte:** `pages/LoginPage.tsx`,
  `pages/RegisterPage.tsx`, `components/AuthComponent/LoginUserForm.tsx`,
  `components/AuthComponent/RegisterUserForm.tsx` — plus
  `AuthComponent/General/Spinner.tsx` and `Schemas/auth.schema.ts`.

**Do not touch (developer's learning scope, §20.4):**

The list above is not a courtesy — it is a constraint. Working auth was delivered
*around* these files rather than through them (§9.2). The consequences that must
not be "helpfully" cleaned up without being asked:

- They still carry the old purple theme (§12.1).
- They account for **every** remaining `tsc` and ESLint failure (§3.6, §21).
- They call `api/auth.api.ts` directly, bypassing the hooks layer (§3.4).

**Refactor when the developer asks (keep behaviour, change structure/style):**
- `LoginUserForm` / `RegisterUserForm` — re-skin to §12, use the `ui/` primitives
  that now exist, move the fetch into `useLogin`/`useRegister`, and fix the unused
  `serverError` state by actually rendering it inline.
- `LoginPage` / `RegisterPage` — extract the duplicated header into `AuthLayout`,
  re-skin, add mobile spacing.
- `AuthComponent/General/Spinner.tsx` — delete it; `ui/Spinner.tsx` supersedes it.
  It survives only because the untouched forms import it (§5).
- Schema identifier typos `registerUserScema` → `registerUserSchema`,
  `logiUserScema` → `loginUserSchema` (rename symbols only; keep the rules).

**Replaced / deleted — done, with reasons on the record:**
- `src/utils/constants.tsx` — **deleted.** Read `import.meta.env.Backend_URL`
  without the required `VITE_` prefix, so it was permanently `undefined`; it was a
  `.tsx` file containing no JSX; nothing imported it. `lib/axios.ts` already reads
  the correct var.
- `src/App.css` — **deleted.** Empty and unimported.
- `src/assets/react.svg`, `src/assets/vite.svg` — **deleted.** Vite template leftovers.
- `README.md` — **replaced** with real project docs. It was unmodified Vite
  boilerplate about template plugins.
- `src/pages/HomePage.tsx` — **replaced.** It was a 5-line
  `<div>HomePage</div>` stub; there was no behaviour to preserve.
- `src/App.tsx`, `src/main.tsx` — **rewritten** to add the guard/layout route tree
  and the missing toastify stylesheet import. The `BrowserRouter` → `App` →
  `Routes` shape was kept.
- The black/purple `#000000` + `#8f0ce7` visual layer — **replaced everywhere
  except the four protected auth files**, per an explicit design direction from
  the user (§12), not agent preference.

**Before replacing anything not listed above:** state its purpose, whether it
works, why it conflicts, and why an incremental refactor won't do. Then ask.

---

## 20. AI Agent Workflow Rules

### 20.1 Every task

1. **Read** this file, then the files you intend to change.
2. **Grep** for existing usages, similar components, and existing types before
   writing anything new. Do not create a second `Button`.
3. **Confirm the API contract** against §8.5 (and the backend source if unsure).
   Never invent an endpoint or field.
4. **Plan the smallest safe change.** Say what you'll touch before touching it
   for anything beyond a couple of files.
5. **Implement**, matching surrounding style, naming, and comment density.
6. **Verify:** `npm run build` (typecheck) and `npm run lint`. Note the
   pre-existing failures in §3.6 — do not claim you introduced or fixed them
   unless you did.
7. **Summarise** what changed, what you verified, and what you deliberately left.

### 20.2 Hard prohibitions

- **Do not modify anything under `Backend/`** unless explicitly instructed.
  Backend bugs go in §22 as notes and get worked around on the frontend.
- Do not invent API endpoints, request fields, or response fields.
- Do not implement unrequested features from the §23 roadmap.
- Do not rewrite the app, restructure directories wholesale, or reformat files
  you weren't asked to change.
- Do not install dependencies without asking. Especially: no state library, no
  data-fetching library, no UI kit, no icon pack (check `public/icons.svg`
  first), no CSS-in-JS.
- Do not create `tailwind.config.js` (§11.1).
- Do not delete existing functionality to make an implementation simpler.
- Do not commit or push unless asked.
- Do not leave `console.log` in committed code. The one in `auth.api.ts` — which
  printed the submitted form data **including the password** — has been removed.
  `LoginUserForm` and `RegisterUserForm` still have theirs; remove them if and
  when the developer hands those files over. `ErrorBoundary`'s `console.error` is
  intentional: it is the only error sink, since no reporting service is wired up.

### 20.3 When to stop and ask

- The task needs a backend endpoint that doesn't exist.
- The task requires a token-storage decision (§9.3).
- The task requires a new dependency.
- The task requires a new color/semantic token.
- The user's instruction contradicts this file in a way that isn't obviously
  intentional.

### 20.4 Learning context

The developer is deliberately hand-building the **Login page, Signup page, and
the core React concepts** behind them, and delegating the rest. Therefore:

- Treat auth-form files as **the developer's territory**. Prefer suggesting
  diffs and explaining the reasoning over silently rewriting them.
- Everywhere else, generated code must still be readable by someone learning
  React: clear names, no clever one-liners, no premature abstraction, explicit
  types at boundaries. Favour a slightly longer obvious implementation over a
  short opaque one.

---

## 21. Testing, Linting & Build

Available scripts (`package.json`):

```bash
npm run dev        # vite dev server
npm run build      # tsc -b && vite build   ← typecheck + production build
npm run lint       # eslint .
npm run preview    # serve the built output
```

Commands to run from `frontend/`:

```bash
npm run build && npm run lint
```

**There is no test setup** — no Vitest, no Testing Library, no test script. Do
not add one unless asked; if asked, Vitest + React Testing Library is the fit
for this Vite stack.

Expectations:

- `npm run build` must pass before you report a task complete. `noUnusedLocals`
  and `noUnusedParameters` are on, so an unused variable is a **build failure**,
  not a warning.
- `npm run lint` must not gain new errors. `@typescript-eslint/no-explicit-any`
  is an error here — type your catches.
- **Both still fail**, but *only* on the pre-existing issues inside the four
  developer-owned auth files (§3.6). Nothing outside those files contributes an
  error. When you report a task, state that explicitly rather than saying "the
  build fails" — otherwise the next session can't tell whether it broke something.
- The exact one-line fixes, for when the developer wants them:
  - `LoginUserForm.tsx:13` — render `serverError` (or drop the state).
  - `RegisterUserForm.tsx:11` — render `server` (or drop the state).
  - both — `catch (error: any)` → `catch (error)` + `const e = error as ApiClientError`.
  - `RegisterUserForm.tsx:26,30` — replace the `a(), b();` comma operators with
    two statements.

`tsconfig.app.json` now has `"strict": true` and an `@/*` → `./src/*` path alias
(mirrored in `vite.config.ts`). Both were added during the implementation pass.

---

## 22. Known Technical Debt

### Frontend — resolved in the implementation pass

Kept as a record so a later session doesn't "rediscover" them or undo the fix.

| # | Issue | Fix |
|---|---|---|
| F1 | **Bearer vs cookie auth mismatch** — no `Authorization` header was ever sent | ✅ Request interceptor in `lib/axios.ts` reads `authSession.getToken()` (§9.1). **Do not remove** |
| F2 | `"multipart/formdata"` typo, and manually setting `Content-Type` dropped the multipart boundary | ✅ Header removed from `auth.api.ts`; axios sets it with a boundary. Same rule applied to `createPost`/`changeProfilePic` |
| F3 | `tsconfig.app.json` had no `"strict": true` | ✅ Enabled |
| F7 | `toast.success(response.message)` on login, but login returns no `message` | ✅ `loginUser()` now returns a synthesised `message`, so the untouched form stops toasting `undefined` |
| F8 | `utils/constants.tsx` read `import.meta.env.Backend_URL` (missing `VITE_`) | ✅ Deleted (§19) |
| F9 | No path aliases; imports were `../../Schemas/...` | ✅ `@/*` → `./src/*` in `tsconfig.app.json` + `vite.config.ts` |
| F14 | `console.log` of form data **including passwords** | ✅ Removed from `auth.api.ts`. Still present in the two protected forms |
| F15 | `index.html` title was `vite-project`; `README.md` was Vite boilerplate | ✅ Both replaced |
| F16 | No error boundary, no 404 route, no post-auth redirect | ✅ `ErrorBoundary`, `NotFoundPage`, and the `PublicOnlyRoute` redirect (§9.2) |
| F17 | `App.tsx` wrapped everything in a pointless `<><div>…</div></>` | ✅ Gone with the route-tree rewrite |
| — | react-toastify's stylesheet was **never imported**, so all toasts rendered unstyled | ✅ `main.tsx` imports `react-toastify/ReactToastify.css` before `index.css` (§12.2b) |

### Frontend — still open

All of these live inside the four developer-owned auth files (§19), which is why
they are still here. Fixing them requires the developer's go-ahead.

| # | Issue | Location | Impact |
|---|---|---|---|
| F4 | `noUnusedLocals` build failures from unused `serverError`/`server` state | both auth forms | `npm run build` fails. The real fix is to **render** the server error inline |
| F5 | `catch (error: any)` | both auth forms | Lint errors; use `ApiClientError` (§8.2) |
| F6 | Comma-operator statements instead of `;` | `RegisterUserForm.tsx:26,30` | Lint errors; `setLoading(true), setServerError(null);` |
| F10 | Schema identifiers misspelled: `registerUserScema`, `logiUserScema` | `Schemas/auth.schema.ts` | Rename |
| F11 | `Schemas/` capitalised; `AuthComponent/` singular PascalCase | `src/` | Inconsistent. Rename carefully — Windows FS is case-insensitive (§5) |
| F12 | No spacing/typography below `md:` | auth pages + forms | Mobile layout is cramped |
| F13 | No `htmlFor` on labels, no `aria-invalid`/`aria-describedby` | both auth forms | Accessibility gap (§18). Everything else uses `ui/Input`, which wires this once |
| F18 | Auth forms call `api/auth.api.ts` directly, bypassing the hooks layer | both auth forms | Accepted deviation (§3.4), not a pattern to copy |
| F19 | No refresh-token retry on 401 — the session just ends | `lib/axios.ts` | Users are signed out when the access token expires rather than silently refreshed. Needs a single-flight queue (§9.2) |

### Backend — DO NOT FIX, work around and report

Verified in `Backend/src/`. These are the user's to fix; the frontend must be
defensive. Mention them if they block a task.

| # | Issue | Location | Frontend workaround |
|---|---|---|---|
| B1 | `verifyJWT` has no cookie fallback | `middlewares/Jwt.middleware.ts` | Send `Authorization: Bearer` (§9.1) |
| B2 | `togglePostLike` sends a response in the `if (isLiked)` branch **and then falls through** to a second `res.status(200).json(...)` | `controllers/like.controller.ts:34,45` | The unlike path double-sends (`ERR_HTTP_HEADERS_SENT` server-side) and the message is wrong. **Never derive like state from the response** — recompute from the post's `likes[]` |
| B3 | `loginUser` error path uses `res.status(600)` — not a valid HTTP status | `controllers/user.controller.ts:136` | May surface as a network-layer error; the interceptor's fallback message covers it |
| B4 | `getUserProfileData` projects `usrname` (typo) and `profileImage`, but the model field is `profilePic`; it also never projects `username` | `controllers/user.controller.ts:560` | Profile username/avatar will be missing. Read `usrname` defensively, fall back to the route param, render initials for the avatar |
| B5 | Feed/profile aggregations project `owner.profileImage` and `commentedBy.profileImage`, but the model stores `profilePic` | `controllers/post.controller.ts` | Avatar fields will be `undefined`. Always render an initials fallback |
| B6 | `deletePost` calls `findByIdAndDelete` **before** the ownership check | `controllers/post.controller.ts:564` | Any authenticated user can delete any post. Do not expose a delete affordance on posts the current user doesn't own — but understand the client-side check is cosmetic, not security |
| B7 | `changeProfilePic` assigns the new URL to `user.profilePic`, then reads it back as `oldimage` and deletes **that** from Cloudinary | `controllers/user.controller.ts:485-490` | Newly uploaded avatar may be destroyed. Expect the URL to 404; keep the initials fallback |
| B8 | `register` returns the full user document, including the bcrypt hash | `controllers/user.controller.ts:84` | Never store or render the `password` field. Strip it in the API layer |
| B9 | `POST users/auth/register` returns `user`, `POST users/auth/login` returns `user` + `accessToken`, and `logout` returns a bare object — three envelope shapes | `controllers/user.controller.ts` | Normalise in `api/auth.api.ts` (§8.3) |
| B10 | `commentsCount` (feed) vs `commentCount` (profile posts) | `controllers/post.controller.ts` | Normalise to one name in frontend types |
| B11 | `GET comments/all/:postId` returns raw `commentedBy` ObjectIds, unpopulated | `controllers/comment.controller.ts:66` | Use the shaped `comments[]` from the feed aggregation when author info is needed |
| B12 | `all-posts` returns **every** post with no pagination and no following filter | `controllers/post.controller.ts:137` | The "feed" is global. Don't promise a following-only feed; no infinite scroll is possible yet |
| B13 | `change-ProfilePic` runs `upload` **before** `verifyJWT` | `routes/user.route.ts:38` | Unauthenticated uploads hit disk. Frontend-side: just ensure the user is authenticated first |
| B14 | `refreshToken` cookies are set without `httpOnly`/`secure`/`sameSite` on login | `controllers/user.controller.ts:118` | Nothing to do client-side; flag it to the user |
| B15 | `CORS_ORIGIN` is not set in `Backend/.env`, so `cors` falls back to `origin: true` | `app.ts:8` | Works in dev with credentials. Will need a real origin before deploy |
| B16 | `getAllPosts` exists in the controller but is not routed | `controllers/post.controller.ts:83` | Ignore it; `all-posts` maps to `getAllPostsForHome` |
| B17 | `accessrefreshtoken` returns `data.accesstoken` (lowercase `t`) | `controllers/user.controller.ts:303` | Read the exact key |

---

## 23. Future Frontend Areas

Intended product scope. Everything the backend supports is now **built** — the
checkmarks below are status, not approval. **Nothing unchecked is approved work.**
Implement only what the user explicitly asks for, one feature at a time.

- **Auth:** login ✅, signup ✅, logout ✅, session persistence ✅, protected
  routes ✅, change password ✅, delete account ✅ — refresh-token retry ❌ (F19)
- **Feed:** home feed ✅, post card ✅, create post (text + image) ✅, edit post
  (content only — the backend cannot change a post's image) ✅, delete post ✅
- **Engagement:** like/unlike toggle with like count and liker list ✅, comments
  list/create/delete ✅
- **Profile:** view profile by username ✅, own profile ✅, user's posts ✅, bio
  add/edit ✅, change profile picture ✅, follow/unfollow ✅, follower/following
  counts ✅
- **Settings:** account settings surface for password + delete ✅ — username and
  email cannot be changed; **no endpoint exists for either**

**Backend-blocked — do not build a fake version of these:** user search,
notifications, feed pagination/infinite scroll, following-only feed, direct
messages, post bookmarks, nested comment replies, comment likes, hashtags,
follower/following *lists* (only counts are exposed).

If the user asks for one of these, say plainly that the backend doesn't support
it and offer either a scoped alternative or a backend change they'd have to make
themselves.

---

## 24. Rules About Modifying Backend Code

1. **`Backend/` is out of scope.** Frontend sessions do not edit it — not
   controllers, routes, models, middleware, or config.
2. Backend bugs get **documented in §22 and worked around on the client**.
3. If a requested feature is impossible without a backend change, stop and say
   so. Describe precisely what endpoint/field would be needed. Do not add it.
4. Never change a request or response shape to suit the frontend. Adapt in
   `src/api/*.api.ts`.
5. Reading `Backend/src/` to verify a contract is **encouraged** — it is the
   authoritative source for §8.5. Read freely, write never.
6. `Backend/.env` contains live secrets. Do not read it, print it, or copy
   values from it. `Backend/example.env` lists the variable names if needed.

---

## 25. Current Project Status

**Phase: feature-complete against the available backend. Auth works end-to-end.**

| Area | Status |
|---|---|
| Tooling (Vite/TS/Tailwind v4/ESLint/React Compiler) | ✅ Configured and working |
| `strict: true` + `@/*` path alias | ✅ Enabled |
| Routing (guards + layout route + 404) | ✅ Working |
| Register form (validation + submit) | ✅ Works; image upload fixed (F2); redirect via `PublicOnlyRoute` |
| Login form (validation + submit) | ✅ Works; token captured; redirect works |
| Authenticated requests | ✅ Bearer header on every request (F1) |
| Auth context / session persistence / logout | ✅ `authSession` + `AuthProvider` + `localStorage` |
| Protected routes | ✅ `ProtectedRoute` / `PublicOnlyRoute` |
| Home feed | ✅ Global feed with loading/empty/error states |
| Posts (create/edit content/delete) | ✅ |
| Likes (optimistic toggle + liker list) | ✅ |
| Comments (inline thread, add, delete own) | ✅ |
| Profile (`/u/:username`, follow, bio, avatar, user's posts) | ✅ |
| Settings (change password, delete account) | ✅ |
| Design system tokens in `index.css` | ✅ Built (§12.2) |
| Retro visual direction applied | 🟡 Everywhere **except** `/login` + `/register` (developer's territory, §19) |
| `ui/` primitives (Button, Input, Card, Modal…) | ✅ 16 primitives + barrel export |
| Types layer (`src/types/`) | ✅ With normalizers for the backend quirks |
| Hooks layer (`src/hooks/`) | ✅ 7 hooks |
| Responsive (3 distinct layouts) | ✅ Mobile tab bar / tablet top nav / desktop sidebar |
| Accessibility (labels, focus, roles, contrast) | 🟡 Done in `ui/` + app screens; the two auth forms still lack it (F13) |
| `npm run build` | ❌ Fails — 2 `TS6133` errors, **both in protected auth files** |
| `npm run lint` | ❌ Fails — 6 errors, **all in protected auth files** |
| Refresh-token retry on 401 | ❌ Not built (F19) — expiry signs the user out |
| Tests | ❌ None, none configured |

### Suggested next steps (for the user to choose from — do not start unsolicited)

1. **Green the build:** the 6 lint + 2 type errors are four one-line fixes inside
   the developer's own auth files (§21). Needs their go-ahead.
2. **Re-skin `/login` + `/register`** onto the retro system using the `ui/`
   primitives that now exist, and add an `AuthLayout` for the duplicated header.
   Developer's territory — collaborate, don't take over.
3. **Migrate the auth forms into the hooks layer** (`useLogin`/`useRegister`),
   which also clears F5/F13/F18 and lets `AuthComponent/General/Spinner.tsx` and
   the capital-S `Schemas/` directory finally go (§5).
4. **Refresh-token retry** (F19) so an expired access token doesn't sign the user
   out mid-session.
5. **A test setup** (Vitest + React Testing Library) — the normalizers in
   `src/types/` and the optimistic-rollback logic in `useLike` are the highest-value
   things to pin down first.

---

## 26. Keeping This File Current

Update `AGENTS.md` in the same change that:

- adds or renames a design token, font, or shadow/border convention
- adds a directory, layer, or architectural pattern
- adds/changes an `api/` module or discovers a new backend contract detail
- resolves or discovers an item in §22
- changes the auth mechanism or token storage
- adds a dependency, script, or config file

Update the "Last verified" date at the top when you re-check the codebase
against this document.
