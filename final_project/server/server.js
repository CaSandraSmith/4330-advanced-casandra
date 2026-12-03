import { ApolloServer } from '@apollo/server'
import { startStandaloneServer } from '@apollo/server/standalone'
import mongoose from 'mongoose'
import 'dotenv/config'
import typeDefs from './schema.js'
import resolvers from './resolvers.js'
import Project from './models/Project.js'
import User from './models/User.js'

await mongoose.connect(process.env.MONGO_URI)
console.log('Connected to MongoDB')

const server = new ApolloServer({ typeDefs, resolvers })

const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async () => ({ Project, User }),
})

console.log(`Server ready at: ${url}`)