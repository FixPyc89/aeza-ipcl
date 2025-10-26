import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
    {
        target: { type: String, required: true },
        checks: { type: [String], default: [] },
        status: { type: String, default: 'pending' },
        result: { type: Object, default: {} }
    },
    { timestamps: true }
);

const Task = mongoose.model('Task', taskSchema);

export default Task;
