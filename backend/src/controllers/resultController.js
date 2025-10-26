import Task from '../models/Task.js';

export const receiveResult = async (req, res) => {
    try {
        const { taskId, agentId, startedAt, finishedAt, results } = req.body;
        if (!taskId) return res.status(400).json({ message: 'taskId required' });

        const task = await Task.findByIdAndUpdate(
            taskId,
            { status: 'done', result: { agentId, startedAt, finishedAt, results } },
            { new: true }
        );

        if (!task) return res.status(404).json({ message: 'Task not found' });

        res.json({ message: 'Result saved', task });
    } catch (err) {
        console.error('receiveResult error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};
