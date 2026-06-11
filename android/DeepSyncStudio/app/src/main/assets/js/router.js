function renderTabbar(idx) {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  bar.innerHTML = TABS.map((t, i) =>
    `<a href="#/${i}" style="color:${i===idx?'#fff':'#a1a1aa'};background:${i===idx?'#27272a':'transparent'};border:1px solid ${i===idx?'#3f3f46':'transparent'}">${esc(t.icon)} ${esc(t.name)}</a>`
  ).join('');
}

function renderUI() {
  const idx = STORE.activeTab;
  const el = document.getElementById('main');
  if (el) el.innerHTML = TABS[idx].render();
  renderTabbar(idx);
}

function route() {
  const m = (location.hash.match(/^#\/(\d+)/) || [])[1];
  let idx = parseInt(m, 10);
  if (isNaN(idx) || idx < 0 || idx >= TABS.length) idx = 0;
  STORE.activeTab = idx;
  renderUI();
}

window.addEventListener('hashchange', route);