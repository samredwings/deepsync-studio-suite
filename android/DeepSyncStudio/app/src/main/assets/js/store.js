window.STORE = {
  activeTab: 0,
  projectName: 'Untitled',
  faceModels: [
    { id: 1, name: 'Model A', img: '👱', iters: 18000, trained: true },
    { id: 2, name: 'Model B', img: '👩', iters: 4200, trained: false }
  ],
  videos: [],
  tracks: [
    { name: 'Base Anchor', color: '#22c55e', progress: 100 },
    { name: 'Face Swap', color: '#3b82f6', progress: 65 },
    { name: 'Lip Sync', color: '#f59e0b', progress: 30 }
  ],
  settings: { safetyFilter: true, intensity: 50, anchorFrame: 0, mutationTolerance: 20 }
};

window.esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);