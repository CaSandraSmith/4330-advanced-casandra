import { ApolloServer } from '@apollo/server'
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer'
import { expressMiddleware } from '@as-integrations/express5'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { createServer } from 'http'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import 'dotenv/config'
import typeDefs from './schema.js'
import resolvers from './resolvers.js'
import User from './models/User.js'
import Project from './models/Project.js'
import { getUserFromToken } from './auth.js'

await mongoose.connect(process.env.MONGO_URI)
console.log('Connected to MongoDB')

const schema = makeExecutableSchema({ typeDefs, resolvers })
const models = { User, Project }

const app = express()
const httpServer = createServer(app)

const server = new ApolloServer({
  schema,
  plugins: [
    ApolloServerPluginDrainHttpServer({ httpServer }),
  ],
})

await server.start()


app.use(
  '/graphql',
  cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? true }),
  express.json(),
  expressMiddleware(server, {
    context: async ({ req }) => ({
      user: getUserFromToken(req.headers.authorization),
      ...models,
    }),
  })
)

const PORT = process.env.PORT || 4000
httpServer.listen(PORT, () => {
  console.log(`Server ready at http://localhost:${PORT}/graphql`)
})
