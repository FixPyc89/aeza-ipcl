import { useState } from "react";
import { createTask, getTask } from "./services/api"; // твой рабочий fetch('/api/...')
import "./App.css";
import { health, testCreateAndFetch } from "./services/api";


export default function App() {
    // состояние формы и вывода
    const [target, setTarget] = useState("");
    const [region, setRegion] = useState("Global");
    const [checks, setChecks] = useState({
        dns: true, http: true, ping: false
    });
    const [taskId, setTaskId] = useState("");
    const [out, setOut] = useState("Готово к работе ✅");
    const [loading, setLoading] = useState(false);

    // переключение чекбоксов
    const toggleCheck = (key) => {
        setChecks(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // собрать выбранные проверки в массив
    const selectedChecks = Object.entries(checks)
        .filter(([, v]) => v)
        .map(([k]) => k);

    // создать задачу
    const onCreate = async () => {
        if (!target.trim()) {
            alert("Введи адрес (например, example.com)");
            return;
        }
        setLoading(true);
        setOut("Создаю задачу…");
        try {
            const data = await createTask({
                target: target.trim(),
                checks: selectedChecks,
            });
            const id = data?.task?._id || data?.task?.id || data?._id || "";
            setTaskId(id);
            setOut(JSON.stringify(data, null, 2));
        } catch (e) {
            setOut(String(e?.message || e));
        } finally {
            setLoading(false);
        }
    };

    // обновить статус
    const onRefresh = async () => {
        if (!taskId.trim()) {
            alert("Сначала укажи Task ID");
            return;
        }
        setLoading(true);
        setOut("Получаю задачу…");
        try {
            const data = await getTask(taskId.trim());
            setOut(JSON.stringify(data, null, 2));
        } catch (e) {
            setOut(String(e?.message || e));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* ШАПКА */}
            <header className="header">
                <div className="header-top">
                    <div className="brand">
                        {/* если имя файла со скобками, можно так: "/logo (2).png" или эквивалентно закодировать пробел */}
                        <img src="/logo (2).png" alt="Logo" className="logo-img" />
                        <div className="title">IPCL · Host Checking</div>
                    </div>

                    <nav className="header-nav">
                        <span>Docs</span>
                        <span>API</span>
                        <span>Status</span>
                    </nav>
                </div>
                <div className="header-bottom">
                    <span>Лёгкая проверка хоста из разных регионов • DNS / HTTP / PING</span>
                </div>
            </header>

            {/* КОНТЕНТ */}
            <main className="container">
                <section className="card" style={{ marginBottom: 16 }}>
                    <h2 style={{ marginTop: 0 }}>Новая проверка</h2>

                    <div className="form-grid" style={{ marginTop: 8 }}>
                        <input
                            className="input"
                            placeholder="Адрес (например, example.com)"
                            value={target}
                            onChange={(e) => setTarget(e.target.value)}
                        />

                        <select
                            className="select"
                            value={region}
                            onChange={(e) => setRegion(e.target.value)}
                        >
                            <option>Global</option>
                            <option>EU</option>
                            <option>US</option>
                            <option>APAC</option>
                        </select>
                    </div>

                    <div className="check-types" style={{ marginTop: 12 }}>
                        <label className="check-type-item">
                            <input type="checkbox" checked={checks.dns} onChange={() => toggleCheck("dns")} />
                            <span>DNS</span>
                        </label>
                        <label className="check-type-item">
                            <input type="checkbox" checked={checks.http} onChange={() => toggleCheck("http")} />
                            <span>HTTP</span>
                        </label>
                        <label className="check-type-item">
                            <input type="checkbox" checked={checks.ping} onChange={() => toggleCheck("ping")} />
                            <span>PING</span>
                        </label>
                    </div>

                    <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
                        <button className="btn" onClick={onCreate} disabled={loading}>
                            Запустить проверку
                        </button>
                        <span className="meta">Выбрано проверок: {selectedChecks.length}</span>
                    </div>
                </section>

                <section className="card">
                    <h2 style={{ marginTop: 0 }}>Статус задачи</h2>

                    <div className="form-grid" style={{ marginTop: 8 }}>
                        <input
                            className="input"
                            placeholder="Task ID"
                            value={taskId}
                            onChange={(e) => setTaskId(e.target.value)}
                        />
                        <button className="btn" onClick={onRefresh} disabled={!taskId || loading}>
                            Обновить статус
                        </button>
                    </div>

                    {/* БЛОК ПРОВЕРКИ БЭКЭНДА */}
                    <section className="card" style={{ marginTop: 16, marginBottom: 16 }}>
                        <h2 style={{ marginTop: 0 }}>Проверка бэкенда</h2>

                        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                            <button
                                className="btn"
                                onClick={async () => {
                                    try {
                                        setOut("Проверяю /api/health …");
                                        const res = await health();
                                        setOut("OK: " + JSON.stringify(res, null, 2));
                                    } catch (e) {
                                        setOut(String(e?.message || e));
                                    }
                                }}
                            >
                                Проверить /api/health
                            </button>

                            <button
                                className="btn"
                                onClick={async () => {
                                    try {
                                        setOut("Делаю пробную задачу и запрашиваю её…");
                                        const res = await testCreateAndFetch();
                                        // положим id в поле — удобно
                                        setTaskId(res.id || "");
                                        setOut(JSON.stringify(res, null, 2));
                                    } catch (e) {
                                        setOut(String(e?.message || e));
                                    }
                                }}
                            >
                                Сделать пробную задачу (E2E)
                            </button>
                        </div>
                    </section>

                    <div className="output">{out}</div>
                </section>
            </main>
        </>
    );
}
