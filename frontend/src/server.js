import express from 'express';
import { MongoClient } from 'mongodb';

const app = express();
app.use(express.json());

// Подключение MongoDB
const client = new MongoClient(process.env.MONGO_URI || 'mongodb://mongo:27017');
let db;

client.connect().then(() => {
    db = client.db('ipcl');
    console.log('MongoDB connected for history!');
});

// Получение истории
app.get('/api/history', async (req, res) => {
    const data = await db.collection('history').find().sort({ timestamp: -1 }).limit(10).toArray();
    res.json(data);
});

// Добавление записи в историю
app.post('/api/history', async (req, res) => {
    const doc = req.body;
    await db.collection('history').insertOne(doc);
    res.json({ status: 'ok' });
});
// Очистить историю
app.delete('/api/history', async (req, res) => {
    await db.collection('history').deleteMany({});
    res.json({ status: 'cleared' });
});
