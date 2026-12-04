const typeDefs = `#graphql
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

type AuthPayload {
  token: String!
  user: User!
}

type Query {
  me: User
  project(id: ID!): Project
}

type Mutation {
  register(username: String!, password: String!): AuthPayload!
  login(username: String!, password: String!): AuthPayload!
  addProject(name: String!, hobby: String!, unit: Unit!, goal: Float!): Project!
  addSession(projectId: ID!, amount: Float!, date: String!, note: String): Session!
}
`

export default typeDefs