import bcrypt from 'bcryptjs'
import { GraphQLError } from 'graphql'
import { signToken, requireAuth, requireOwner } from './auth.js'

const sumSessions = (project) =>
  project.sessions.reduce((sum, session) => sum + session.amount, 0)

const encodeCursor = (id) => Buffer.from(String(id)).toString('base64')
const decodeCursor = (cursor) => Buffer.from(cursor, 'base64').toString('utf8')

const resolvers = {
  Query: {
    me: (_, __, { user, User }) => (user ? User.findById(user.userId).exec() : null),
    project: async (_, { id }, context) => {
      requireAuth(context)
      const project = await context.Project.findById(id).exec()
      if (!project) return null
      requireOwner(context, project)
      return project
    },
    projectsConnection: async (_, { first, after }, context) => {
      const user = requireAuth(context)
      const limit = Math.min(Math.max(first, 1), 50)

      const filter = { userId: user.userId }
      if (after) filter._id = { $gt: decodeCursor(after) }

      const docs = await context.Project.find(filter)
        .sort({ _id: 1 })
        .limit(limit + 1)
        .exec()
      const hasNextPage = docs.length > limit
      const projects = docs.slice(0, limit)

      const edges = projects.map((project) => ({
        node: project,
        cursor: encodeCursor(project.id),
      }))

      return {
        edges,
        pageInfo: {
          hasNextPage,
          endCursor: edges.length ? edges[edges.length - 1].cursor : null,
        },
      }
    },
  },
  Mutation: {
    register: async (_, { username, password }, { User }) => {
      if (password.length < 8) {
        throw new GraphQLError('Password must be at least 8 characters', {
          extensions: { code: 'BAD_USER_INPUT' },
        })
      }
      const existing = await User.findOne({ username }).exec()
      if (existing) {
        throw new GraphQLError('Username already in use', {
          extensions: { code: 'BAD_USER_INPUT' },
        })
      }
      const passwordHash = await bcrypt.hash(password, 10)
      const user = await User.create({ username, passwordHash })
      return { token: signToken(user), user }
    },
    login: async (_, { username, password }, { User }) => {
      const user = await User.findOne({ username }).exec()
      const valid = user && (await bcrypt.compare(password, user.passwordHash))
      if (!valid) {
        throw new GraphQLError('Invalid username or password', {
          extensions: { code: 'UNAUTHENTICATED' },
        })
      }
      return { token: signToken(user), user }
    },
    addProject: (_, args, context) => {
      const user = requireAuth(context)
      return context.Project.create({ ...args, userId: user.userId })
    },
    addSession: async (_, { projectId, ...session }, context) => {
      requireAuth(context)
      const project = await context.Project.findById(projectId).exec()
      if (!project) {
        throw new GraphQLError('Project not found', {
          extensions: { code: 'NOT_FOUND' },
        })
      }
      requireOwner(context, project)
      project.sessions.push(session)
      await project.save()
      return project.sessions[project.sessions.length - 1]
    },
  },
  User: {
    projects: (user, _, { Project }) => Project.find({ userId: user.id }).exec(),
  },
  Project: {
    totalProgress: (project) => sumSessions(project),
    percentComplete: (project) => sumSessions(project) / project.goal,
  },
}

export default resolvers