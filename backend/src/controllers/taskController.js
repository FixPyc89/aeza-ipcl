// controllers/taskController.js (пример)
export async function createTask(req, res) {
    try {
        const { target, checks } = req.body || {};

        // 1) ВАЛИДАЦИЯ
        if (!target || typeof target !== 'string' || !target.trim()) {
            return res.status(400).json({ message: 'Поле "target" обязательно и должно быть строкой' });
        }
        const allow = new Set(['dns','http','ping']);
        const checksArr = Array.isArray(checks)
            ? checks.filter(x => typeof x === 'string' && allow.has(x))
            : [];

        // 2) СОЗДАНИЕ ЗАДАЧИ В БД (минимально необходимое)
        // Пример под Mongoose:
        // const task = await Task.create({
        //   target: target.trim(),
        //   checks: checksArr,
        //   status: 'queued'
        // });

        // Если ты пока не хочешь трогать БД — сделаем мок-ответ (но лучше реальный save):
        const task = {
            _id: (Date.now().toString(16) + Math.random().toString(16).slice(2)),
            target: target.trim(),
            checks: checksArr,
            status: 'queued',
            createdAt: new Date().toISOString()
        };

        // 3) ПУШ В REDIS — НЕ КРИТИЧЕН (не должен ронять ответ)
        try {
            // await pushToQueue('taskQueue', JSON.stringify({ taskId: task._id, target: task.target, checks: task.checks }));
        } catch (e) {
            console.warn('Queue push failed (игнорируем в dev):', e?.message || e);
        }

        return res.status(201).json({ task });
    } catch (err) {
        console.error('createTask failed:', err);
        return res.status(500).json({ message: 'Server error', details: String(err?.message || err) });
    }
}
