window.TABS = [
  { name: 'Editor',  icon: '🎞️', render: () => `
    <div class="panel"><h2>Frame Preview</h2>
      <div style="aspect-ratio:16/9;background:#000;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#52525b">Tracked</div>
    </div>
    <div class="panel"><h2>Timeline</h2>
      ${STORE.tracks.map(t => `
        <div style="margin-bottom:8px">
          <div class="flex-sb"><span style="font-size:12px">${esc(t.name)}</span><span style="font-size:11px;color:#71717a">${t.progress}%</span></div>
          <div class="timeline-bar"><div class="fill" style="background:${t.color};width:${t.progress}%"></div></div>
        </div>`).join('')}
    </div>` },
  { name: 'FaceID', icon: '🧠', render: () => `
    <div class="panel"><h2>Face Database</h2>
      ${STORE.faceModels.map(m => `
        <div class="flex-sb" style="padding:8px 0;border-bottom:1px solid #27272a">
          <span style="font-size:24px">${m.img}</span>
          <div style="flex:1;margin-left:10px"><div style="font-size:13px;color:#fff">${esc(m.name)}</div>
          <div style="font-size:11px;color:#71717a">${m.iters} iters · ${m.trained?'Trained':'Untrained'}</div></div>
        </div>`).join('')}
    </div>
    <div class="panel"><h2>Consistency Engine</h2>
      <label style="font-size:12px">Anchor Frame: ${STORE.settings.anchorFrame}</label>
      <input type="range" min="0" max="100" value="${STORE.settings.anchorFrame}" oninput="STORE.settings.anchorFrame=+this.value;renderUI()">
      <label style="font-size:12px">Mutation Tolerance: ${STORE.settings.mutationTolerance}%</label>
      <input type="range" min="0" max="100" value="${STORE.settings.mutationTolerance}" oninput="STORE.settings.mutationTolerance=+this.value;renderUI()">
    </div>` },
  { name: 'Sync', icon: '🎤', render: () => `
    <div class="panel"><h2>Video Sources</h2>
      <button class="btn primary" onclick="STORE.videos.push({name:'video_'+(STORE.videos.length+1)+'.mp4'});renderUI()">+ Import Video</button>
      <div style="margin-top:10px">${STORE.videos.map(v=>`<div style="padding:6px 0;font-size:12px">📹 ${esc(v.name)}</div>`).join('')||'<div style="color:#71717a;font-size:12px;margin-top:8px">No videos imported</div>'}</div>
    </div>` },
  { name: 'Blur', icon: '🌫️', render: () => `
    <div class="panel"><h2>Motion Blur</h2>
      <label style="font-size:12px">Intensity: ${STORE.settings.intensity}%</label>
      <input type="range" min="0" max="100" value="${STORE.settings.intensity}" oninput="STORE.settings.intensity=+this.value;renderUI()">
    </div>` },
  { name: 'Cloud', icon: '☁️', render: () => `
    <div class="panel"><h2>Cloud Compute</h2>
      <div class="flex-sb" style="padding:10px 0">
        <div><div style="font-size:12px">🛡️ Safety Filter</div>
        <small style="color:#71717a">Local processing · No NSFW blocks</small></div>
        <input type="checkbox" ${STORE.settings.safetyFilter?'':'checked'} onchange="STORE.settings.safetyFilter=!this.checked;renderUI()">
      </div>
    </div>` }
];