(function () {
  'use strict';

  const css = `
.topbar {
  position: sticky; top: 0; z-index: 40;
  display: flex; gap: 8px;
  padding: max(10px, env(safe-area-inset-top)) 16px 10px;
  background: #050506;
  border-bottom: 1px solid rgba(255,255,255,0.05);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
}
.topbar-pill {
  flex: 1 1 0; min-width: 0;
  display: inline-flex; align-items: center; gap: 8px;
  padding: 9px 14px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 10px;
  text-decoration: none;
  color: #FAFAFA;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, border-color 0.15s;
}
.topbar-pill:hover { background: rgba(255,255,255,0.06); border-color: rgba(255,255,255,0.10); }
.topbar-pill-dot {
  width: 6px; height: 6px; border-radius: 50%;
  background: #6BE3A4; flex-shrink: 0;
}
.topbar-pill.warn .topbar-pill-dot { background: #C9A227; }
.topbar-pill.miss .topbar-pill-dot {
  background: #FF6B6B;
  animation: topbar-miss-pulse 1.6s ease-in-out infinite;
}
@keyframes topbar-miss-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255,107,107,0.5); }
  50%      { box-shadow: 0 0 0 4px rgba(255,107,107,0); }
}
.topbar-pill-label {
  font-size: 10px; font-weight: 700;
  letter-spacing: 0.16em; text-transform: uppercase;
  color: rgba(255,255,255,0.45);
  flex-shrink: 0;
}
.topbar-pill-count {
  margin-left: auto;
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  font-size: 12px; font-weight: 700;
  color: #FAFAFA;
  font-variant-numeric: tabular-nums;
}
html, body { -webkit-text-size-adjust: 100%; }
@media (max-width: 768px) {
  html { touch-action: pan-y; }
  ::-webkit-scrollbar { width: 0; height: 0; display: none; }
  html, body { scrollbar-width: none; -ms-overflow-style: none; }
}
@media (max-width: 480px) {
  .topbar { padding-left: 12px; padding-right: 12px; gap: 6px; }
  .topbar-pill { padding: 8px 11px; }
  .topbar-pill-label { font-size: 9px; }
  .topbar-pill-count { font-size: 11px; }
}
`;

  const html = `
<header class="topbar" id="topbar" role="navigation" aria-label="Navigation">
  <a href="index.html" class="topbar-pill" id="topbarGoals">
    <span class="topbar-pill-dot"></span>
    <span class="topbar-pill-label">Goals</span>
    <span class="topbar-pill-count" id="topbarGoalsCount">0/0</span>
  </a>
  <a href="finance.html" class="topbar-pill" id="topbarFinance">
    <span class="topbar-pill-dot"></span>
    <span class="topbar-pill-label">Finance</span>
  </a>
</header>
`;

  function injectStyleAndHTML() {
    if (document.getElementById('topbar')) return;
    const style = document.createElement('style');
    style.id = 'topbar-style';
    style.textContent = css;
    document.head.appendChild(style);
    const wrap = document.createElement('div');
    wrap.innerHTML = html.trim();
    document.body.insertBefore(wrap.firstChild, document.body.firstChild);
  }

  function activeDateKey() {
    const now = new Date();
    const d = new Date(now);
    if (now.getHours() < 6) d.setDate(d.getDate() - 1);
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function getGoalsProgress() {
    const key = 'goals:' + activeDateKey();
    let goals = [];
    try { goals = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    const total = Array.isArray(goals) ? goals.length : 0;
    const done  = total ? goals.filter(g => g && g.done).length : 0;
    return { done, total };
  }

  function classifyGoals(done, total) {
    if (total === 0) return 'idle';
    if (done >= total) return 'good';
    const h = new Date().getHours();
    if (h >= 18 && done < total * 0.5) return 'miss';
    return 'warn';
  }

  function render() {
    const goalsEl = document.getElementById('topbarGoals');
    if (!goalsEl) return;
    const g = getGoalsProgress();
    document.getElementById('topbarGoalsCount').textContent =
      g.total ? g.done + '/' + g.total : '0/0';
    goalsEl.classList.remove('warn', 'miss');
    const status = classifyGoals(g.done, g.total);
    if (status === 'warn' || status === 'miss') goalsEl.classList.add(status);
  }

  function lockGestures() {
    document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    document.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
    document.addEventListener('gestureend', e => e.preventDefault(), { passive: false });
    let lastTouch = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  }

  function boot() {
    injectStyleAndHTML();
    render();
    lockGestures();
    window.addEventListener('storage', render);
    window.addEventListener('focus', render);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
    setInterval(render, 30 * 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
