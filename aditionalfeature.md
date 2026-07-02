# Team To-Do Feature — Architecture & Implementation Guide

This document is a build plan for adding **team-based to-do lists** to `tasktracker`, on top of the existing personal to-do functionality. It's written so you can hand sections of it straight to a coding agent (Claude Code, Copilot, Cursor, etc.) as task instructions.

> **Note on your current repo:** GitHub only shows `backend/` and `frontend/` folders with a single commit, and the language breakdown (JS/CSS/HTML, no framework signature visible from the repo listing) suggests an early-stage Node.js + vanilla JS/HTML scaffold. This guide assumes **Node.js + Express + MongoDB** on the backend, since that's the most common stack for this kind of project and pairs naturally with a JS-heavy repo. If your `backend/` actually uses something else (Django, Spring Boot, etc.), the *architecture and data model* below still apply — only the code snippets in the "agent instructions" section will need translating.

---

## 1. Feature Overview

Two kinds of to-do lists will coexist:

1. **Personal to-dos** — private to one user (already exists / straightforward).
2. **Team to-dos** — belong to a **Team**, contain tasks that can each be **assigned to a specific team member**, and are visible/editable by any member of that team.

Team lifecycle requirements you specified:

- A user must have an account to be added to a team.
- A user can **create a team** and **invite colleagues** who already have accounts.
- Invited colleagues must **accept** before they're full members (so people can't be silently added).
- Once a team exists, members **reuse it** — no need to recreate it to make more to-dos.
- **Any member** of a team can create a new team to-do list / add tasks to it, not just the creator.
- A user can belong to **multiple teams** at once, and can **create additional teams**.
- Old teams are **never auto-deleted**. Only the **team admin** (creator, by default) can delete a team, and only explicitly.

---

## 2. Recommended Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Backend runtime | Node.js + Express | Matches your existing `backend/` JS folder |
| Database | MongoDB + Mongoose | Flexible schema, easy to model teams/memberships/tasks, free tier on Atlas |
| Auth | JWT (access token) stored in httpOnly cookie or `Authorization` header | Stateless, simple to implement, works well with an SPA-style frontend |
| Password hashing | bcrypt | Industry standard |
| Frontend | Whatever `frontend/` already uses (vanilla JS/HTML/CSS, or React if you add it) | Keep it consistent with what's there |
| Validation | `express-validator` or `zod` | Prevents bad data at the API boundary |
| Real-time (optional, later) | Socket.IO | So team members see task updates live without refreshing |

If you'd rather use PostgreSQL/Prisma instead of MongoDB/Mongoose, the schema in Section 3 translates directly to relational tables — I've written it in a way that maps 1:1 either way.

---

## 3. Data Model

Five core collections/tables:

### `User`
```
{
  _id,
  name,
  email,        // unique, used for inviting people
  password,     // hashed
  createdAt
}
```

### `Team`
```
{
  _id,
  name,
  description,
  createdBy: ObjectId (User),   // original admin
  isDeleted: false,             // soft delete flag — see Section 5
  createdAt
}
```

### `TeamMembership`
This is the join table between `User` and `Team` — it's the key to "invite → accept → persist" and to roles.
```
{
  _id,
  team: ObjectId (Team),
  user: ObjectId (User),
  role: "admin" | "member",
  status: "pending" | "accepted" | "declined",
  invitedBy: ObjectId (User),
  joinedAt
}
```
- One document per (team, user) pair — enforce a unique compound index on `{team, user}`.
- `status: "pending"` = invite sent, not yet accepted. The user won't see the team's to-dos until they accept.
- `role: "admin"` = can invite/remove members and **delete the team**. The creator gets `admin` automatically; admins can promote others.

### `Todo` (personal)
```
{
  _id,
  title,
  description,
  owner: ObjectId (User),
  status: "pending" | "in-progress" | "done",
  dueDate,
  createdAt
}
```

### `TeamTodo` (a team's to-do list — effectively a container, e.g. "Sprint 12 tasks")
```
{
  _id,
  team: ObjectId (Team),
  title,          // e.g. "Sprint 12"
  createdBy: ObjectId (User),
  isDeleted: false,
  createdAt
}
```

### `TeamTask` (an individual task inside a team to-do list, assigned to one member)
```
{
  _id,
  teamTodo: ObjectId (TeamTodo),
  team: ObjectId (Team),        // denormalized for faster queries/permission checks
  title,
  description,
  assignedTo: ObjectId (User),  // the one person responsible
  assignedBy: ObjectId (User),
  status: "pending" | "in-progress" | "done",
  dueDate,
  createdAt
}
```

**Why split `TeamTodo` and `TeamTask` instead of one flat list?** It lets a team have several named lists (e.g. "Sprint 12", "Client X onboarding") that persist independently, matching your requirement that teams and their to-do history stick around and get reused rather than being recreated each time.

---

## 4. Authentication & Authorization

- Standard email/password signup + login → JWT issued on login, verified on every protected route via middleware (`requireAuth`).
- A second middleware, `requireTeamMember(teamId)`, checks that `req.user` has an **accepted** `TeamMembership` for that team before allowing access to that team's data. Use this on every team/team-todo/team-task route.
- A third middleware, `requireTeamAdmin(teamId)`, checks `role === "admin"` — used only for invite-management and team deletion.

Authorization rules to enforce server-side (not just hidden in the UI):
- Only accepted members can view/create team to-dos and tasks.
- Any accepted member can create a `TeamTodo` and add `TeamTask`s (per your spec — not admin-only).
- Only an admin can: invite new members, remove members, promote/demote roles, delete the team.
- A user can only reassign/edit a task if they're a member of that task's team (decide if you want to further restrict editing to the assignee + admins — common and recommended).

---

## 5. Team Lifecycle in Detail

**Create team**
`POST /api/teams` → creates `Team` doc + one `TeamMembership` for the creator with `role: admin, status: accepted`.

**Invite a colleague**
`POST /api/teams/:teamId/invite { email }`
- Look up the user by email. If they don't have an account, return an error telling the inviter the person needs to sign up first (per your requirement that people must already be registered).
- Create a `TeamMembership` with `status: pending`.
- (Optional but nice) send an in-app notification or email.

**Accept/decline invite**
`POST /api/teams/:teamId/respond { accept: true|false }` — flips `status` to `accepted` or `declined`. Only the invited user can call this for themselves.

**List "my teams"**
`GET /api/teams` → all teams where the current user has an **accepted** membership. This is what makes teams "persist" — the user just sees their existing teams every time they log in, no recreation needed.

**Create another team**
Same `POST /api/teams` endpoint — nothing stops a user from creating a second, third, etc. team. Each is fully independent.

**Delete a team (admin-only, explicit)**
`DELETE /api/teams/:teamId`
- Guarded by `requireTeamAdmin`.
- **Soft delete**: set `isDeleted: true` rather than actually removing the document. This is important — it means:
  - The team disappears from members' active team lists.
  - Historical `TeamTodo`/`TeamTask` records are preserved (useful for audit/history, and matches your "shouldn't get deleted until the admin deletes it" requirement literally — nothing disappears silently or automatically).
  - You can add a "restore" or "permanently delete" admin-only action later if needed.

---

## 6. Team To-Do & Task Flow

1. Any accepted member opens a team → sees existing `TeamTodo` lists for that team (persisted, not recreated).
2. They can create a new `TeamTodo` ("Sprint 13") within the existing team, or add tasks to an existing one.
3. When adding a `TeamTask`, the UI shows a dropdown of the team's accepted members (`GET /api/teams/:teamId/members`) so the creator picks who it's assigned to.
4. Each member's dashboard shows: their personal to-dos **and** a filtered view of "tasks assigned to me" across all their teams (`GET /api/tasks/mine` — query `TeamTask` where `assignedTo = req.user._id`).
5. Status updates (`pending → in-progress → done`) are done by the assignee (and optionally admins).

---

## 7. API Endpoint Summary

```
Auth
  POST   /api/auth/signup
  POST   /api/auth/login

Personal Todos
  GET    /api/todos
  POST   /api/todos
  PATCH  /api/todos/:id
  DELETE /api/todos/:id

Teams
  POST   /api/teams                     create team (creator becomes admin)
  GET    /api/teams                     list my accepted teams
  GET    /api/teams/:teamId             team details
  DELETE /api/teams/:teamId             admin-only, soft delete
  GET    /api/teams/:teamId/members     list members + roles + status

Invitations
  POST   /api/teams/:teamId/invite      admin-only, invite by email
  POST   /api/teams/:teamId/respond     invited user accepts/declines
  GET    /api/invites/pending           invites awaiting the current user

Team Todos & Tasks
  GET    /api/teams/:teamId/todos                    list team's to-do lists
  POST   /api/teams/:teamId/todos                     create a new list (any member)
  GET    /api/teams/:teamId/todos/:todoId/tasks       list tasks in a list
  POST   /api/teams/:teamId/todos/:todoId/tasks       add task + assignee (any member)
  PATCH  /api/teams/:teamId/tasks/:taskId             update status/details
  DELETE /api/teams/:teamId/tasks/:taskId

  GET    /api/tasks/mine                              tasks assigned to me, across all teams
```

---

## 8. Frontend Pages/Components Needed

- **Dashboard** — tabs or sections: "My To-Dos" / "My Teams" / "Tasks Assigned to Me"
- **Teams list page** — cards for each team the user belongs to, "+ Create Team" button
- **Team detail page** — member list (with roles/status), list of `TeamTodo`s, "+ New List" and "+ Invite Member" (admin only) buttons
- **Team to-do list view** — tasks with assignee avatar/name, status dropdown, "+ Add Task" (with assignee picker)
- **Pending invites widget** — shown on login if the user has invites awaiting a response
- **Team settings (admin only)** — rename team, manage roles, delete team (with a confirmation dialog, since deletion is intentionally irreversible-by-default in the UI even though it's a soft delete on the backend)

---

## 9. Suggested Build Order (good phases for a coding-agent workflow)

Doing it in this order keeps each step testable before the next depends on it:

1. **Auth** (if not already done) — signup/login/JWT middleware.
2. **Personal todos** CRUD (if not already done).
3. **Team model + create/list teams** — no invites yet, just creator-as-admin.
4. **Membership + invite/accept flow** — this is the trickiest part; test thoroughly with two test accounts.
5. **Team to-do lists (`TeamTodo`) CRUD**, scoped to accepted members.
6. **Team tasks (`TeamTask`) CRUD**, with the assignee picker pulling from team members.
7. **"Tasks assigned to me" aggregated view.**
8. **Admin actions**: remove member, promote/demote, soft-delete team.
9. **Frontend polish**: notifications for invites, status badges, filters.
10. *(Optional)* Real-time updates via Socket.IO so teammates see new/changed tasks live.

---

## 10. Example Prompts for Your Coding Agent

If you're using Claude Code or a similar agent, feed it one phase at a time rather than the whole feature at once — smaller, verifiable steps produce more reliable code. Example prompts:

> "In `backend/`, add a Mongoose model `Team` with fields `name`, `description`, `createdBy`, `isDeleted`, `createdAt`. Add a `TeamMembership` model with `team`, `user`, `role` (enum admin/member), `status` (enum pending/accepted/declined), `invitedBy`, `joinedAt`, and a unique compound index on `{team, user}`."

> "Add `POST /api/teams` that creates a Team and a TeamMembership for the creator with role admin and status accepted. Require the existing `requireAuth` middleware."

> "Add a `requireTeamMember` middleware that checks the logged-in user has a TeamMembership on the given `:teamId` with status accepted, and returns 403 otherwise. Apply it to all `/api/teams/:teamId/*` routes except invite-response."

> "Add `POST /api/teams/:teamId/invite` — admin-only (write a `requireTeamAdmin` middleware too) — that looks up a user by email and creates a pending TeamMembership. If no user exists with that email, return a 404 with a clear message that they need an account first."

Feeding the agent the data model from Section 3 and the endpoint list from Section 7 up front (paste those sections into the prompt/context) will keep its output consistent across phases.

---

## 11. Edge Cases to Handle

- Inviting someone who's already a member (pending or accepted) → reject with a clear error, don't create a duplicate.
- Inviting yourself → reject.
- A user who's invited but never accepts → they should not see any of the team's data, and shouldn't be assignable to tasks.
- Removing a member who has tasks assigned to them → decide a policy (e.g. auto-unassign, or block removal until reassigned) and enforce it server-side.
- Last admin leaving/being removed → either block it, or auto-promote another member, so a team is never left without an admin.
- Deleting a team with active tasks → soft delete only; never hard-delete, per your requirement.

---

## 12. Testing Checklist

- [ ] User A creates a team → becomes admin automatically
- [ ] User A invites User B (existing account) → User B sees pending invite
- [ ] User A invites an email with no account → clear error, no membership created
- [ ] User B accepts → can now see the team and its to-do lists
- [ ] User B (a regular member, not admin) creates a new `TeamTodo` and adds a task assigned to User A → succeeds
- [ ] User C (not a member) tries to view the team's to-dos → 403
- [ ] User A creates a *second* team → first team and its to-do lists are untouched
- [ ] User A (admin) deletes Team 1 → it disappears from both users' team lists, but the data still exists in the DB with `isDeleted: true`
- [ ] Non-admin tries to delete a team → 403

---

## 13. Possible Future Enhancements

- Email notifications for invites and task assignments
- Due-date reminders
- Kanban-style board view per `TeamTodo`
- Activity log per team (who did what, when)
- Restore-deleted-team admin tool