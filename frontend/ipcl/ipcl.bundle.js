(function(){
  const API_BASE = window.IPCL_API_BASE || '/api';

  // ---- DOM utils ----
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
    const esc = (s) => (s == null ? '' : String(s)).replace(
        /[&<>"']/g,
        c => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[c]
    );

  // Remove nav buttons ("Главная", "Агенты") even if rendered dynamically
  const navRemover = new MutationObserver(() => {
    $$('a,button,li').forEach(el => {
      const t = (el.textContent||'').trim().toLowerCase();
      if (t === 'агенты' || t === 'главная' || t === 'agents' || t === 'home') {
        el.remove();
      }
    });
  });
  navRemover.observe(document.documentElement, { childList: true, subtree: true });

  // Heuristic element detection if data-* hooks are missing
  function autoFind() {
    const target = document.querySelector('[data-ipcl-target]') ||
                   document.querySelector('input[type="text"], input[type="search"]');

    const submit = document.querySelector('[data-ipcl-submit]') ||
                   $$('button').find(b => /проверить|check|start/i.test(b.textContent||''));

    function findCheck(name) {
      return document.querySelector(`[data-ipcl-check="${name}"]`) ||
             $$('label,input').find(n => /checkbox/i.test(n.type||'') && new RegExp(name, 'i').test(n.textContent||n.id||n.name||''));
    }

    const dns = findCheck('dns');
    const http = findCheck('http');
    const ping = findCheck('ping');
    const tcp = findCheck('tcp');
    const traceroute = findCheck('traceroute');

    const dnsType = document.querySelector('[data-ipcl-dns-type]') ||
                    $$('select').find(s => /(dns|a|aaaa|mx|ns|txt)/i.test(s.outerHTML));

    const httpPort = document.querySelector('[data-ipcl-http-port]') ||
                     $$('input').find(i => i.type==='number' && /http/i.test(i.name||i.id||''));

    const https = document.querySelector('[data-ipcl-https]') ||
                  $$('input').find(i => i.type==='checkbox' && /https|ssl/i.test(i.name||i.id||''));

    const tcpPort = document.querySelector('[data-ipcl-tcp-port]') ||
                    $$('input').find(i => i.type==='number' && /tcp|port/i.test(i.name||i.id||''));

    // Create result/map containers if missing
    let results = document.querySelector('[data-ipcl-results]');
    if (!results && submit) {
      results = document.createElement('div');
      results.setAttribute('data-ipcl-results','');
      submit.insertAdjacentElement('afterend', results);
    }
    let map = document.querySelector('[data-ipcl-map]');
    if (!map) {
      map = document.createElement('div');
      map.setAttribute('data-ipcl-map','');
      (results?.parentElement||document.body).appendChild(map);
    }
    let trace = document.querySelector('[data-ipcl-trace]');
    if (!trace && map) {
      trace = document.createElement('div');
      trace.setAttribute('data-ipcl-trace','');
      map.insertAdjacentElement('afterend', trace);
    }

    return { target, submit, dns, http, ping, tcp, traceroute, dnsType, httpPort, https, tcpPort, results, map, trace };
  }

  function collectChecks(el) {
    const checks = [];
    if (el.dns && isChecked(el.dns)) checks.push('dns');
    if (el.http && isChecked(el.http)) checks.push('http');
    if (el.ping && isChecked(el.ping)) checks.push('ping');
    if (el.tcp && isChecked(el.tcp)) checks.push('tcp');
    if (el.traceroute && isChecked(el.traceroute)) checks.push('traceroute');
    return checks;
  }
  function isChecked(node) {
    if (!node) return false;
    if (node.tagName === 'INPUT' && node.type === 'checkbox') return node.checked;
    // maybe label contains checkbox
    const cb = node.querySelector && node.querySelector('input[type="checkbox"]');
    return cb ? cb.checked : false;
  }

  function collectParams(el) {
    const p = {};
    if (el.dnsType)   p.dnsType = el.dnsType.value || 'A';
    if (el.httpPort)  p.httpPort = parseInt(el.httpPort.value || '80', 10);
    if (el.https)     p.https = !!(el.https.checked);
    if (el.tcpPort)   p.tcpPort = parseInt(el.tcpPort.value || '80', 10);
    return p;
  }

  async function postJSON(url, body) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP '+r.status);
    return await r.json();
  }
  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error('HTTP '+r.status);
    return await r.json();
  }

  function renderResults(el, task) {
    if (!el.results) return;
    const res = task.results || {};
    const rows = [];

    if (res.dns) rows.push(tr('DNS', res.dns.ok, res.dns.type, res.dns.data || res.dns.error, res.dns.time));
    if (res.http) rows.push(tr('HTTP', res.http.ok, res.http.status, res.http.url, res.http.time));
    if (res.ping) rows.push(tr('Ping', res.ping.ok, res.ping.avg ? ('avg ' + res.ping.avg + ' ms') : '', res.ping.error || '', null));
    if (res.tcp) rows.push(tr('TCP', res.tcp.ok, 'port ' + res.tcp.port, res.tcp.error || '', res.tcp.time));
    if (res.traceroute) rows.push(tr('Traceroute', res.traceroute.ok, (res.traceroute.hops||[]).length + ' hops', res.traceroute.error || '', null));

    el.results.innerHTML = `
      <div class="ipcl-results">
        <table class="ipcl-table">
          <thead><tr><th>Проверка</th><th>OK</th><th>Ключ</th><th>Данные</th><th>Время</th></tr></thead>
          <tbody>${rows.join('') || '<tr><td colspan="5">Нет данных</td></tr>'}</tbody>
        </table>
      </div>`;

    // Map
    if (el.map && res.geoip && res.geoip.ok && Array.isArray(res.geoip.ll)) {
      window.IpCLLocation && window.IpCLLocation.renderMap(el.map, res.geoip.ll[0], res.geoip.ll[1], {
        label: `${res.geoip.city || ''} ${res.geoip.country || ''}`.trim()
      });
    }
    // Traceroute
    if (el.trace) {
      if (res.traceroute && res.traceroute.ok) {
        const items = (res.traceroute.hops||[]).map(h => `<li>#${h.hop} — ${esc(h.ip || '—')} ${h.rtt?`(${h.rtt} ms)`:''}</li>`).join('');
        el.trace.innerHTML = `<ul class="ipcl-trace">${items || '<li>Нет hop-ов</li>'}</ul>`;
      } else if (res.traceroute && !res.traceroute.ok) {
        el.trace.innerHTML = `<div class="ipcl-trace-error">${esc(res.traceroute.error || 'Traceroute error')}</div>`;
      } else {
        el.trace.innerHTML = '';
      }
    }
  }

  function tr(name, ok, key, data, time) {
    const dataStr = typeof data === 'string' ? data : JSON.stringify(data);
    return `<tr>
      <td>${esc(name)}</td>
      <td>${ok ? '✅' : '❌'}</td>
      <td>${esc(key || '')}</td>
      <td>${esc(dataStr || '')}</td>
      <td>${time != null ? (time + ' ms') : '—'}</td>
    </tr>`;
  }

  async function handleSubmit(el) {
    const target = el.target?.value?.trim();
    if (!target) { alert('Введите домен или IP'); return; }
    const checks = collectChecks(el);
    if (!checks.length) { alert('Выберите хотя бы одну проверку'); return; }
    const params = collectParams(el);

    if (el.results) el.results.innerHTML = '<div class="ipcl-loading">Выполняется...</div>';

    try {
      const { id } = await postJSON(`${API_BASE}/tasks`, { target, checks, params });
      const t = await pollTask(id);
      renderResults(el, t);
    } catch (e) {
      console.error(e);
      if (el.results) el.results.innerHTML = '<div class="ipcl-error">Ошибка: ' + e.message + '</div>';
    }
  }

  async function pollTask(id, interval=2000, timeout=60000) {
    const started = Date.now();
    while (true) {
      const t = await getJSON(`${API_BASE}/tasks/${id}`);
      if (t.status === 'done' || t.status === 'error') return t;
      if (Date.now() - started > timeout) return t;
      await new Promise(r => setTimeout(r, interval));
    }
  }

  function bootstrap() {
    const el = autoFind();
    if (!el.submit) {
      console.warn('IpCL: кнопка запуска не найдена');
      return;
    }
    el.submit.addEventListener('click', (e)=>{ e.preventDefault(); handleSubmit(el); });
    el.target?.addEventListener('keydown', (e)=>{ if (e.key==='Enter'){ e.preventDefault(); handleSubmit(el); }});
  }

  // Wait for React to mount
  document.addEventListener('DOMContentLoaded', () => {
    // start immediately and also watch for SPA re-renders
    bootstrap();
    const mo = new MutationObserver(() => bootstrap());
    mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  });
})();
