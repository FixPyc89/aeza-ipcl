import Redis from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

let client = null;
let ready = false;

// Если REDIS_URL задан — попробуем подключиться.
// Если не задан — будем работать без Redis.
if (process.env.REDIS_URL) {
    client = new Redis(process.env.REDIS_URL);
    client.on('connect', () => {
        ready = true;
        console.log('Connected to Redis');
    });
    client.on('error', (err) => {
        ready = false;
        console.warn('Redis not available:', err?.message || err);
    });
} else {
    console.warn('REDIS_URL is not set. Redis is disabled.');
}

// Универсальная обёртка для безопасной отправки задачи в очередь
export async function pushToQueue(queueName, payload) {
    if (client && ready) {
        // ioredis поддерживает команду rpush
        return client.rpush(queueName, payload);
    }
    // Фолбэк: ничего не ломаем, просто логируем
    console.log(`[FAKE QUEUE] ${queueName}:`, payload);
    return 1;
}

export default { pushToQueue };
