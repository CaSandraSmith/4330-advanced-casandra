import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import 'dotenv/config'
import User from './models/User.js'
import Project from './models/Project.js'

const username = 'demo'
const password = 'password123'

const hobbies = [
  { hobby: 'Puzzles', unit: 'pieces', goal: 1000 },
  { hobby: 'Video Games', unit: 'hours', goal: 60 },
  { hobby: 'Reading', unit: 'chapters', goal: 40 },
  { hobby: 'Painting', unit: 'hours', goal: 20 },
  { hobby: 'Crochet', unit: 'pieces', goal: 12 },
]

await mongoose.connect(process.env.MONGO_URI)

let user = await User.findOne({ username })
if (!user) {
  const passwordHash = await bcrypt.hash(password, 10)
  user = await User.create({ username, passwordHash })
  console.log(`Created user "${username}" (password: ${password})`)
}

const projects = Array.from({ length: 25 }, (_, i) => {
  const { hobby, unit, goal } = hobbies[i % hobbies.length]
  return {
    name: `${hobby} project ${i + 1}`,
    hobby,
    unit,
    goal,
    userId: user._id,
    sessions: [{ amount: Math.round((goal * ((i % 9) + 1)) / 10), date: '2026-10-01' }],
  }
})

await Project.insertMany(projects)
console.log(`Inserted ${projects.length} projects for "${username}"`)
await mongoose.disconnect()