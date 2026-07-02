// backend/models/TeamTask.js
const mongoose = require('mongoose');

const teamTaskSchema = new mongoose.Schema(
  {
    teamTodo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Todo', // references Team Todo
      required: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'completed'],
      default: 'todo',
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Indexes for efficient queries
teamTaskSchema.index({ team: 1 });
teamTaskSchema.index({ teamTodo: 1 });
teamTaskSchema.index({ assignedTo: 1 });
teamTaskSchema.index({ status: 1 });

teamTaskSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('TeamTask', teamTaskSchema);
