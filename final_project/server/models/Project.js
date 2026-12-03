import mongoose from 'mongoose'

const sessionSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0 },
  date: { type: String, required: true },
  note: { type: String, trim: true },
})

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 50 },
  hobby: { type: String, required: true, trim: true },
  unit: {
    type: String,
    required: true,
    enum: ['hours', 'chapters', 'pieces', 'levels'],
  },
  goal: { type: Number, required: true, min: 1 },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  sessions: [sessionSchema],
})

export default mongoose.model('Project', projectSchema)