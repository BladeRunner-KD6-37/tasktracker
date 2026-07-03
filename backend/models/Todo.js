// backend/models/Todo.js
const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

todoSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    ret.completed = ret.status === 'completed';
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Todo', todoSchema);
