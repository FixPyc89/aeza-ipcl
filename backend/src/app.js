import express from "express";
import cors from "cors";
import taskRoutes from "./routes/taskRoutes.js";
import resultRoutes from './routes/resultRoutes.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((req, _res, next) => {
    if (req.method === 'POST' && req.url.startsWith('/api/')) {
        console.log('[API IN]', req.method, req.url, req.body);
    } else {
        console.log('[API IN]', req.method, req.url);
    }
    next();
});

app.use('/api/results', resultRoutes);

app.get("/", (req, res) => {
    res.send("Бекенд IpCL запущен");
});

app.use("/api/tasks", taskRoutes);
app.get('/api/health', (req, res) => {
    res.json({ ok: true, time: new Date().toISOString() });
});


export default app;
