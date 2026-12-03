import { gql } from '@apollo/client'

export const GET_USER = gql`
  query GetUser($id: ID!) {
    user(id: $id) {
      id
      username
      projects {
        id
        name
        hobby
        unit
        goal
        totalProgress
        percentComplete
      }
    }
  }
`

export const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    project(id: $id) {
      id
      name
      hobby
      unit
      goal
      totalProgress
      percentComplete
      sessions {
        id
        amount
        date
        note
      }
    }
  }
`

export const ADD_USER = gql`
  mutation AddUser($username: String!) {
    addUser(username: $username) {
      id
      username
    }
  }
`

export const ADD_PROJECT = gql`
  mutation AddProject(
    $userId: ID!
    $name: String!
    $hobby: String!
    $unit: Unit!
    $goal: Float!
  ) {
    addProject(
      userId: $userId
      name: $name
      hobby: $hobby
      unit: $unit
      goal: $goal
    ) {
      id
      name
      hobby
      unit
      goal
      totalProgress
      percentComplete
    }
  }
`

export const ADD_SESSION = gql`
  mutation AddSession(
    $projectId: ID!
    $amount: Float!
    $date: String!
    $note: String
  ) {
    addSession(
      projectId: $projectId
      amount: $amount
      date: $date
      note: $note
    ) {
      id
      amount
      date
      note
    }
  }
`