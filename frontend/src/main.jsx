import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx"; // убедись, что у тебя есть файл App.jsx рядом
// Если есть общий CSS, можно подключить: import "./index.css";

const rootEl = document.getElementById("root");
// На всякий случай: если в index.html нет <div id="root"> — создадим его
const container = rootEl || (() => {
    const el = document.createElement("div");
    el.id = "root";
    document.body.appendChild(el);
    return el;
})();

createRoot(container).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
