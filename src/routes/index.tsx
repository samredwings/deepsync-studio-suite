import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DeepSync Studio" },
      { name: "description", content: "Mobile-first lipsync and face-swap studio for short-form video." },
      { property: "og:title", content: "DeepSync Studio" },
      { property: "og:description", content: "Mobile-first lipsync and face-swap studio for short-form video." },
    ],
  }),
  component: Index,
});

const TABS = ["Source", "Faces", "Sync", "Quality", "Export"] as const;
type Tab = (typeof TABS)[number];

function Index() {
  const [tab, setTab] = useState<Tab>("Source");
  const [strength, setStrength] = useState(72);
  const [smoothing, setSmoothing] = useState(40);
  const [offset, setOffset] = useState(0);
  const [enhance, setEnhance] = useState(true);
  const [hires, setHires] = useState(false);
  const [activeFace, setActiveFace] = useState(0);
  const faces = ["🧑", "👩", "🧔", "👧"];

  return (
    <>
      <style>{styles}</style>
      <div id="app">
        <div id="topbar">
          <h1>🎬 DeepSync</h1>
          <div id="tabbar">
            {TABS.map((t) => (
              <a
                key={t}
                onClick={() => setTab(t)}
                style={{
                  background: tab === t ? "#4f46e5" : "#27272a",
                  color: tab === t ? "#fff" : "#a1a1aa",
                  cursor: "pointer",
                }}
              >
                {t}
              </a>
            ))}
          </div>
        </div>

        <div id="main">
          {tab === "Source" && (
            <>
              <Panel title="Source Video">
                <div className="dropzone">Tap to upload or drop a clip (MP4 · MOV · WebM)</div>
                <div className="flex" style={{ marginTop: 10 }}>
                  <button className="btn btn-sm">Choose File</button>
                  <button className="btn btn-sm btn-ghost">Paste URL</button>
                </div>
                <div className="timeline-bar">
                  <div className="fill" style={{ background: "#4f46e5", width: "34%" }} />
                  <div className="thumb" style={{ left: "34%" }} />
                </div>
                <div className="flex-sb">
                  <span className="badge">00:00:12</span>
                  <span className="badge">00:00:36</span>
                </div>
              </Panel>

              <Panel title="Audio Track">
                <div className="track">🎙️ voiceover_take_3.wav · 0:24</div>
                <div className="track">🎵 backing_music.mp3 · 0:36</div>
                <button className="btn btn-sm btn-ghost">+ Add audio</button>
              </Panel>
            </>
          )}

          {tab === "Faces" && (
            <Panel title="Detected Faces">
              <p>Pick the face DeepSync should drive with your audio.</p>
              <div className="flex" style={{ marginTop: 10, flexWrap: "wrap" }}>
                {faces.map((f, i) => (
                  <div
                    key={i}
                    className={"face-avatar" + (activeFace === i ? " active" : "")}
                    onClick={() => setActiveFace(i)}
                    style={{ cursor: "pointer" }}
                  >
                    {f}
                  </div>
                ))}
              </div>
              <div className="grid2" style={{ marginTop: 14 }}>
                <button className="btn btn-sm">Re-detect</button>
                <button className="btn btn-sm btn-ghost">Mask edges</button>
              </div>
            </Panel>
          )}

          {tab === "Sync" && (
            <>
              <Panel title="Lipsync Strength">
                <Slider value={strength} onChange={setStrength} suffix="%" />
              </Panel>
              <Panel title="Mouth Smoothing">
                <Slider value={smoothing} onChange={setSmoothing} suffix="%" />
              </Panel>
              <Panel title="Audio Offset">
                <Slider value={offset} onChange={setOffset} min={-500} max={500} suffix="ms" />
              </Panel>
              <Panel title="Preview">
                <button className="btn btn-green">▶ Generate Preview</button>
              </Panel>
            </>
          )}

          {tab === "Quality" && (
            <Panel title="Enhancement">
              <Toggle label="Face restoration (GFPGAN)" checked={enhance} onChange={setEnhance} />
              <Toggle label="Hi-res upscale (2×)" checked={hires} onChange={setHires} />
              <div style={{ marginTop: 10 }}>
                <label style={{ fontSize: 11, color: "#a1a1aa" }}>Model</label>
                <select defaultValue="wav2lip-hd">
                  <option value="wav2lip">wav2lip · fast</option>
                  <option value="wav2lip-hd">wav2lip-hd · balanced</option>
                  <option value="sadtalker">sadtalker · expressive</option>
                </select>
              </div>
            </Panel>
          )}

          {tab === "Export" && (
            <>
              <Panel title="Export Settings">
                <div className="flex-c">
                  <div>
                    <label style={{ fontSize: 11, color: "#a1a1aa" }}>Resolution</label>
                    <select defaultValue="1080p">
                      <option>720p</option>
                      <option>1080p</option>
                      <option>4K</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: "#a1a1aa" }}>Format</label>
                    <select defaultValue="mp4">
                      <option>mp4</option>
                      <option>mov</option>
                      <option>webm</option>
                    </select>
                  </div>
                </div>
              </Panel>
              <Panel title="Render">
                <p>Estimated time: ~45s · Credits: 3</p>
                <div className="flex" style={{ marginTop: 10 }}>
                  <button className="btn btn-green">⬇ Export</button>
                  <button className="btn btn-sm btn-warn">Draft</button>
                  <button className="btn btn-sm btn-danger">Cancel</button>
                </div>
              </Panel>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="panel">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  suffix = "",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <div>
      <div className="flex-sb" style={{ marginBottom: 6 }}>
        <span style={{ fontSize: 11, color: "#a1a1aa" }}>Value</span>
        <span className="badge">
          {value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (b: boolean) => void;
}) {
  return (
    <label className="flex-sb" style={{ padding: "8px 0", cursor: "pointer" }}>
      <span style={{ fontSize: 12 }}>{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

const styles = `
  #app *{margin:0;padding:0;box-sizing:border-box}
  #app{position:fixed;inset:0;background:#09090b;color:#d4d4d8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;flex-direction:column;-webkit-tap-highlight-color:transparent}
  #topbar{display:flex;align-items:center;padding:8px 12px;background:#18181b;border-bottom:1px solid #27272a;gap:10px}
  #topbar h1{font-size:15px;font-weight:700;color:#fff;margin:0;flex-shrink:0}
  #tabbar{display:flex;gap:4px;overflow-x:auto;flex:1;padding:2px 0}
  #tabbar a{white-space:nowrap;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;text-decoration:none;transition:all .15s;flex-shrink:0;display:inline-block}
  #main{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:10px}
  .panel{background:#18181b;border-radius:8px;border:1px solid #27272a;padding:14px;margin-bottom:10px}
  .panel h3{font-size:13px;margin:0 0 8px 0;border-bottom:1px solid #27272a;padding-bottom:6px;color:#fff;font-weight:600}
  .panel p{font-size:11px;color:#a1a1aa}
  .btn{background:#4f46e5;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-size:12px;font-weight:600;cursor:pointer}
  .btn-sm{padding:6px 10px;font-size:11px}
  .btn-warn{background:#eab308;color:#000}
  .btn-danger{background:#ef4444;color:#fff}
  .btn-green{background:#22c55e;color:#000}
  .btn-ghost{background:#27272a;border:1px solid #3f3f46;color:#fff}
  input,select{background:#27272a;border:1px solid #3f3f46;color:#fff;padding:7px 10px;border-radius:5px;font-size:12px;width:100%;outline:none;font-family:inherit}
  input:focus,select:focus{border-color:#4f46e5}
  input[type=range]{width:100%;accent-color:#4f46e5;height:4px;padding:0;background:#3f3f46;border-radius:2px;-webkit-appearance:none}
  input[type=checkbox]{accent-color:#4f46e5;width:18px;height:18px;padding:0}
  .flex{display:flex;gap:8px}
  .flex-c{display:flex;flex-direction:column;gap:10px}
  .flex-sb{display:flex;justify-content:space-between;align-items:center}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .badge{background:#27272a;padding:2px 8px;border-radius:10px;font-size:10px;color:#d4d4d8}
  .dropzone{border:2px dashed #3f3f46;padding:24px;text-align:center;border-radius:6px;color:#a1a1aa;font-size:12px}
  .face-avatar{width:48px;height:48px;background:#27272a;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:22px}
  .face-avatar.active{outline:2px solid #4f46e5;outline-offset:2px}
  .track{background:#27272a;height:36px;border-radius:4px;display:flex;align-items:center;padding:0 10px;font-size:11px;margin-bottom:6px}
  .timeline-bar{height:4px;background:#3f3f46;border-radius:2px;position:relative;margin:14px 0}
  .timeline-bar .fill{height:100%;border-radius:2px}
  .timeline-bar .thumb{position:absolute;top:-4px;width:12px;height:12px;background:#fff;border-radius:50%;margin-left:-6px}
`;
