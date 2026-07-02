# Team To-Do Feature — Step-by-Step Build Roadmap

This is the execution checklist for the architecture described in `TEAM_TODO_FEATURE.md`. Each step is scoped small enough to hand to a coding agent (or do yourself) in one sitting, and to test before moving to the next. Don't skip ahead — most later steps depend on earlier ones existing and working.

Check items off as you go. Steps marked **[TEST]** are checkpoints — don't move on until they pass.

---

## Phase 0 — Baseline Check

- [ ] Confirm what already exists in `backend/` and `frontend/` (auth? personal todos? nothing yet?)
- [ ] Confirm DB connection is working (MongoDB URI in `.env`, connects on server start)
- [ ] Confirm you can already register/login a user, OR note that Phase 1 needs to build this first

---

## Phase 1 — Auth Foundation (skip if already done)

- [ ] `User` model: `name`, `email` (unique), `password` (hashed), `createdAt`
- [ ] `POST /api/auth/signup` — hash password with bcrypt, create user
- [ ] `POST /api/auth/login` — verify password, issue JWT
- [ ] `requireAuth` middleware — verifies JWT from header/cookie, attaches `req.user`
- [ ] `GET /api/auth/me` — returns current logged-in user (useful for frontend to check session)
- [ ] **[TEST]** Sign up two separate test users (User A, User B) via Postman/Thunder Client. Confirm login returns a token and `GET /api/auth/me` works with it.

---

## Phase 2 — Personal To-Dos (skip if already done)

- [ ] `Todo` model: `title`, `description`, `owner`, `status`, `dueDate`, `createdAt`
- [ ] `POST /api/todos` — create, `owner` set from `req.user`
- [ ] `GET /api/todos` — list only the logged-in user's todos
- [ ] `PATCH /api/todos/:id` — update, only if `owner === req.user`
- [ ] `DELETE /api/todos/:id` — same ownership check
- [ ] **[TEST]** User A creates a todo. User B calls `GET /api/todos` and does **not** see User A's todo.

---

## Phase 3 — Team Creation (no invites yet)

- [ ] `Team` model: `name`, `description`, `createdBy`, `isDeleted` (default `false`), `createdAt`
- [ ] `TeamMembership` model: `team`, `user`, `role` (`admin`/`member`), `status` (`pending`/`accepted`/`declined`), `invitedBy`, `joinedAt`. Add a unique compound index on `{team, user}`.
- [ ] `POST /api/teams` — creates `Team`, then creates a `TeamMembership` for the creator with `role: admin`, `status: accepted`
- [ ] `GET /api/teams` — returns all teams where `req.user` has an **accepted** membership and `isDeleted: false`
- [ ] `GET /api/teams/:teamId` — team details (only if requester is an accepted member — build `requireTeamMember` middleware now, you'll reuse it everywhere below)
- [ ] **[TEST]** User A creates "Team Alpha". `GET /api/teams` for User A shows it. `GET /api/teams` for User B does not.

---

## Phase 4 — Invitations & Membership

- [ ] `requireTeamAdmin` middleware — checks `role: admin` + `status: accepted` for the given team
- [ ] `POST /api/teams/:teamId/invite { email }` (admin-only)
  - Look up user by email
  - If not found → 404 with message "This person needs an account before they can be invited"
  - If a `TeamMembership` already exists for that pair → 400 "Already invited or a member"
  - Else create `TeamMembership` with `status: pending`
- [ ] `GET /api/invites/pending` — list teams/invites where `req.user` has a pending membership
- [ ] `POST /api/teams/:teamId/respond { accept: true|false }` — only the invited user can call this for themselves; flips their own `status`
- [ ] `GET /api/teams/:teamId/members` — list all memberships (with user name/email/role/status) for a team, visible to accepted members only
- [ ] **[TEST]** User A invites User B to Team Alpha by email. User B's `GET /api/invites/pending` shows it. User B accepts. `GET /api/teams` for User B now shows Team Alpha. `GET /api/teams/:teamId/members` shows both A (admin) and B (member).
- [ ] **[TEST]** User A tries to invite an email with no account → gets the clear 404 error, no membership is created.
- [ ] **[TEST]** User A tries to invite User B again after they're already a member → gets the 400 "already a member" error.

---

## Phase 5 — Team To-Do Lists

- [ ] `TeamTodo` model: `team`, `title`, `createdBy`, `isDeleted`, `createdAt`
- [ ] `POST /api/teams/:teamId/todos` — any **accepted member** (not admin-only) can create a new list
- [ ] `GET /api/teams/:teamId/todos` — list all non-deleted `TeamTodo`s for that team, accepted members only
- [ ] **[TEST]** User B (a regular member, not the admin) creates a new `TeamTodo` called "Sprint 1" in Team Alpha. It shows up when User A lists the team's todos too — confirming both directions of "any member can create" and "shared visibility."

---

## Phase 6 — Team Tasks (the assignable units)

- [ ] `TeamTask` model: `teamTodo`, `team`, `title`, `description`, `assignedTo`, `assignedBy`, `status`, `dueDate`, `createdAt`
- [ ] `POST /api/teams/:teamId/todos/:todoId/tasks` — create a task; validate `assignedTo` is an accepted member of that team (reject otherwise)
- [ ] `GET /api/teams/:teamId/todos/:todoId/tasks` — list tasks in that list
- [ ] `PATCH /api/teams/:teamId/tasks/:taskId` — update status/title/etc. (decide: any member, or only assignee + admin — enforce whichever you pick)
- [ ] `DELETE /api/teams/:teamId/tasks/:taskId` — decide: admin-only, or creator + admin
- [ ] **[TEST]** User A creates a task in "Sprint 1" assigned to User B. User B can see it in the list and update its status to `in-progress`.
- [ ] **[TEST]** Try assigning a task to a user who isn't a member of the team → should be rejected.

---

## Phase 7 — "My Tasks" Aggregated View

- [ ] `GET /api/tasks/mine` — query `TeamTask` where `assignedTo === req.user._id`, across all teams, joined with team + list names so the frontend can show context (e.g. "Team Alpha / Sprint 1: Fix login bug")
- [ ] **[TEST]** User B calls this and sees the task from Phase 6, correctly labeled with team + list name.

---

## Phase 8 — Admin Management Actions

- [ ] `DELETE /api/teams/:teamId/members/:userId` (admin-only) — remove a member; decide + enforce your policy for their assigned tasks (auto-unassign is simplest)
- [ ] `PATCH /api/teams/:teamId/members/:userId { role }` (admin-only) — promote/demote
- [ ] Guard against removing/demoting the **last remaining admin** of a team
- [ ] `DELETE /api/teams/:teamId` (admin-only) — **soft delete**: set `isDeleted: true`, don't remove documents
- [ ] **[TEST]** Non-admin tries any of the above → 403
- [ ] **[TEST]** Admin deletes Team Alpha → it disappears from `GET /api/teams` for both users, but the `Team`, `TeamTodo`, and `TeamTask` documents still exist in the database (verify directly in MongoDB/Compass)

---

## Phase 9 — Frontend: Auth & Personal Todos

*(skip individual items already built)*

- [ ] Signup / Login pages, store JWT (cookie or localStorage per your existing pattern)
- [ ] Personal to-do list page: create/list/update/delete
- [ ] Basic logged-in layout/nav shell you'll reuse for team pages

---

## Phase 10 — Frontend: Teams

- [ ] "My Teams" page — list of team cards + "Create Team" button/form
- [ ] Pending-invites widget/banner on dashboard (from `GET /api/invites/pending`), with Accept/Decline buttons
- [ ] Team detail page — shows member list with roles/status
- [ ] "Invite Member" form (admin only — hide/disable for non-admins) with email input, shows the "needs an account" error clearly if it happens

---

## Phase 11 — Frontend: Team To-Dos & Tasks

- [ ] Within a team page, list its `TeamTodo`s, "+ New List" button
- [ ] Inside a list, show tasks with assignee name and status badge
- [ ] "+ Add Task" form with an assignee dropdown populated from that team's accepted members
- [ ] Status update control (dropdown or buttons) on each task
- [ ] "Tasks Assigned to Me" section on the main dashboard, pulling from `GET /api/tasks/mine`

---

## Phase 12 — Admin UI + Polish

- [ ] Team settings panel (admin-only): rename team, remove member, promote/demote, delete team
- [ ] Confirmation dialog before deleting a team (make the irreversible-feeling action deliberate even though it's a soft delete)
- [ ] Empty states ("You're not part of any teams yet — create one!")
- [ ] Loading/error states on all the above

---

## Phase 13 — Full Regression Pass

Run through the entire checklist from `TEAM_TODO_FEATURE.md` Section 12 end-to-end with two real browser sessions (or incognito + normal window) as User A and User B, clicking through the UI rather than hitting the API directly. This catches integration issues the per-phase API tests won't.

---

## Optional Later Phases

- [ ] Email notifications for invites/assignments
- [ ] Due-date reminders
- [ ] Real-time updates (Socket.IO) so teammates see changes without refreshing
- [ ] Activity log per team
- [ ] Kanban/board view for `TeamTodo` lists

---

## How to Use This With a Coding Agent

Work one checkbox — or one phase at a time. A good pattern per step:

1. Paste the relevant model/endpoint description from this file (or from `TEAM_TODO_FEATURE.md`) into your prompt.
2. Ask the agent to implement just that step.
3. Run the **[TEST]** for that phase yourself before asking for the next one.
4. Commit after each passing phase — small commits make it easy to roll back if a later phase reveals an earlier assumption was wrong.