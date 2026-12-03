import { GraphQLError } from 'graphql'

const sumSessions = (project) =>
  project.sessions.reduce((sum, session) => sum + session.amount, 0)

const resolvers = {
  Query: {
    user: (_, { id }, { User }) => User.findById(id).exec(),
    project: (_, { id }, { Project }) => Project.findById(id).exec(),
  },
  Mutation: {
    addUser: (_, args, { User }) => User.create(args),
    addProject: (_, args, { Project }) => Project.create(args),
    addSession: async (_, { projectId, ...session }, { Project }) => {
      const project = await Project.findById(projectId).exec()
      if (!project) {
        throw new GraphQLError('Project not found', {
          extensions: { code: 'NOT_FOUND' },
        })
      }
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