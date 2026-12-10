# Final project plan

## Types and fields

```graphql
type User {
  id: ID!
  username: String!
  projects: [Project!]!
}

enum Unit {
  hours
  chapters
  pieces
  levels
}

type Project {
  id: ID!
  name: String!
  hobby: String!
  unit: Unit!
  goal: Float!
  totalProgress: Float!
  percentComplete: Float!
  sessions: [Session!]!
}

type Session {
  id: ID!
  amount: Float!
  date: String!
  note: String
}
```

Auth and pagination add `AuthPayload`, `ProjectConnection`, `ProjectEdge`, and `PageInfo`. `totalProgress` and `percentComplete` are computed from the sessions, not stored.

## Relationships

* User → [Project] (a user has many projects)
* Project → [Session] (a project has many sessions)

**User → Project: reference.** A user can have any number of projects, and projects are fetched on their own. Embedding them in the user would make the user document grow without limit and make it awkward to load or update one project. Storing `userId` on each project also makes it easy to find all of a user's projects. `Project.userId` is indexed because almost every query filters by it.

**Project → Session: embed.** Sessions only make sense as part of a project. They are never queried on their own, they are always shown with their project, and one project will realistically have a modest number of sessions. Embedding means one read returns the project and its history, and it needs no extra collection or resolver.

## MongoDB models

Two Mongoose models, `User` and `Project`. Sessions are stored inside each project, so there's no separate Session model.

## Nested resolvers

- `User.projects` finds the projects where `userId` matches the user's id.
- `Project.totalProgress` and `Project.percentComplete` are computed from the embedded sessions.

There is no `Project.user` resolver, because users only ever see their own projects. `Project.sessions` needs no resolver, because the sessions are embedded.

## Decisions along the way

- **Authorization:** ownership. `requireOwner` checks `project.userId` against the logged-in user and throws `FORBIDDEN`. `addProject` takes the owner from the token, not from an argument.
- **Pagination:** cursor-based on `_id`, merged on the client with `relayStylePagination`. I chose cursor over offset so pages don't skip or repeat items when projects are added.
- **Cache updates:** adding a project refetches the list; adding a session is optimistic and updates the project's totals in the cache. Logout clears the cache.
