// frontend/src/services/api.js
// Запросы на бэкенд. Используем короткие пути /api/... (Vite proxy).

// POST /api/tasks — создать задачу
export async function createTask({ target, checks = [] }) {
    const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, checks }),
    });
    if (!res.ok) {
        let msg = `Ошибка создания задачи: ${res.status}`;
        try { const j = await res.json(); if (j?.message) msg += ` — ${j.message}`; } catch {}
        throw new Error(msg);
    }
    return res.json();
}

// GET /api/tasks/:id — получить задачу по id
export async function getTask(taskId) {
    const res = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`);
    if (!res.ok) {
        let msg = `Ошибка получения задачи: ${res.status}`;
        try { const j = await res.json(); if (j?.message) msg += ` — ${j.message}`; } catch {}
        throw new Error(msg);
    }
    return res.json();
}
// ПИНГ БЭКЭНДА: /api/health
export async function health() {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return res.json();
}

// E2E-ТЕСТ: создать задачу и тут же получить её по id
export async function testCreateAndFetch() {
    // 1) создаём
    const created = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: 'example.com', checks: ['dns','http'] }),
    });
    if (!created.ok) {
        let msg = `Create failed: ${created.status}`;
        try { const j = await created.json(); if (j?.message) msg += ` — ${j.message}`; } catch {}
        throw new Error(msg);
    }
    const data = await created.json();
    const id = data?.task?._id || data?._id || data?.id;
    if (!id) throw new Error('В ответе нет id задачи');

    // 2) получаем
    const got = await fetch(`/api/tasks/${encodeURIComponent(id)}`);
    if (!got.ok) throw new Error(`Fetch failed: ${got.status}`);
    const result = await got.json();

    return { created: data, fetched: result, id };
}
