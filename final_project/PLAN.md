# Final project plan

A hobby tracker where users log progress on their own hobby projects. Projects have a hobby category you can filter by.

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

## Relationships

* User → [Project] (a user has many projects)
* Project → [Session] (a project has many sessions)

**User → Project: reference.** A user can have any number of projects, and projects are fetched on their own. Embedding them in the user would make the user document grow without limit and make it awkward to load or update one project. Storing `userId` on each project also makes it easy to find all of a user's projects. `Project.userId` is indexed because almost every query filters by it.

**Project → Session: embed.** Sessions only make sense as part of a project. They are never queried on their own, they are always shown with their project, and one project will realistically have multiple sessions. Embedding means one read returns the project and its history, and it needs no extra collection or resolver.

## MongoDB models

Two Mongoose models, `User` and `Project`. Sessions are stored inside each project, so there's no separate Session model.

## Nested resolvers

The User → Project relationship is resolved with a nested resolver:

- `User.projects` finds the projects where `userId` matches the user's id.

There is no `Project.user` resolver, because users only ever see their own projects, so the owner is already known. 

`Project.sessions` needs no resolver, because the sessions are embedded and load with the project.