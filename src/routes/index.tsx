import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DeepSync Studio" },
      {
        name: "description",
        content:
          "Mobile-first deepfake, face-sync and multi-video frame merge studio.",
      },
      { property: "og:title", content: "DeepSync Studio" },
      {
        property: "og:description",
        content:
          "Mobile-first deepfake, face-sync and multi-video frame merge studio.",
      },
    ],
  }),
  component: Index,
});

type FaceModel = { id: number; name: string; img: string; iters: number; trained: boolean };
type Track = { name: string; color: string; locked: boolean };
type Video = { name: string };

function Index() {
  const [activeTab, setActiveTab] = useState(0);
  const [createSubTab, setCreateSubTab] = useState(0);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [projectName] = useState("Untitled");
  const [faceModels, setFaceModels] = useState<FaceModel[]>([
    { id: 1, name: "Model A", img: "👱", iters: 18000, trained: true },
    { id: 2, name: "Model B", img: "👩", iters: 4200, trained: false },
  ]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [tracks] = useState<Track[]>([
    { name: "Base Anchor", color: "#22c55e", locked: false },
    { name: "Motion Var 1", color: "#eab308", locked: false },
    { name: "Alpha Mask", color: "#ef4444", locked: false },
  ]);
  const [mutationTolerance, setMutationTolerance] = useState(30);
  const [anchorFrame, setAnchorFrame] = useState(1);
  const [blurIntensity, setBlurIntensity] = useState(45);

  const NAV = [
    { name: "Create", icon: "✨" },
    { name: "Library", icon: "🗂" },
    { name: "Faces", icon: "👤" },
    { name: "Profile", icon: "👋" },
  ];
  const CREATE_SUB = [
    { name: "Editor", icon: "✂️" },
    { name: "Sync", icon: "🔗" },
    { name: "Blur", icon: "💧" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div id="app">
        <div id="topbar">
          <h1>🎬 DeepSync</h1>
          <span className="badge" style={{ marginLeft: "auto" }}>
            {NAV[activeTab].name}
          </span>
        </div>

        <div id="main">
          {activeTab === 0 && (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div id="subtabs">
                {CREATE_SUB.map((t, i) => (
                  <button
                    key={t.name}
                    onClick={() => setCreateSubTab(i)}
                    className={"subtab" + (createSubTab === i ? " active" : "")}
                  >
                    {t.icon} {t.name}
                  </button>
                ))}
              </div>
              {createSubTab === 0 && (
                <EditorTab projectName={projectName} tracks={tracks} />
              )}
              {createSubTab === 1 && (
                <SyncTab videos={videos} setVideos={setVideos} />
              )}
              {createSubTab === 2 && (
                <BlurTab intensity={blurIntensity} setIntensity={setBlurIntensity} />
              )}
            </div>
          )}
          {activeTab === 1 && (
            <LibraryTab videos={videos} setVideos={setVideos} tracks={tracks} />
          )}
          {activeTab === 2 && (
            <FaceIDTab
              faceModels={faceModels}
              setFaceModels={setFaceModels}
              mutationTolerance={mutationTolerance}
              setMutationTolerance={setMutationTolerance}
              anchorFrame={anchorFrame}
              setAnchorFrame={setAnchorFrame}
            />
          )}
          {activeTab === 3 && (
            <ProfileTab
              advancedOpen={advancedOpen}
              setAdvancedOpen={setAdvancedOpen}
            />
          )}
        </div>

        <nav id="bottomnav">
          {NAV.map((t, i) => (
            <button
              key={t.name}
              onClick={() => setActiveTab(i)}
              className={"navbtn" + (activeTab === i ? " active" : "")}
            >
              <span className="navicon">{t.icon}</span>
              <span className="navlbl">{t.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

function EditorTab({ projectName, tracks }: { projectName: string; tracks: Track[] }) {
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 8, minHeight: 280 }}>
        <div
          style={{
            width: 42,
            background: "#18181b",
            padding: "6px 3px",
            borderRadius: 8,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            alignItems: "center",
            border: "1px solid #27272a",
            flexShrink: 0,
          }}
        >
          {[
            { icon: "✂️", color: "#fff", title: "Frame Extractor" },
            { icon: "🖌️", color: "#4f46e5", title: "Alpha Mask" },
            { icon: "🔲", color: "#fff", title: "Subject Tracker" },
            { icon: "💧", color: "#fff", title: "Blur" },
            { icon: "🪄", color: "#eab308", title: "Restore" },
          ].map((b) => (
            <button
              key={b.title}
              title={b.title}
              style={{
                background: "none",
                border: "none",
                color: b.color,
                fontSize: 17,
                padding: 3,
                cursor: "pointer",
              }}
            >
              {b.icon}
            </button>
          ))}
        </div>
        <div
          style={{
            flex: 1,
            background: "#000",
            border: "1px solid #27272a",
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div style={{ color: "#52525b", fontSize: 12, textAlign: "center" }}>
            🎥 Frame Preview
            <br />
            <span style={{ fontSize: 10 }}>Drop video to begin</span>
          </div>
          <div
            style={{
              position: "absolute",
              border: "2px dashed #22c55e",
              width: "30%",
              height: "40%",
              top: "25%",
              left: "30%",
              boxShadow: "0 0 12px rgba(34,197,94,.2)",
              borderRadius: 2,
            }}
          >
            <span
              style={{
                background: "#22c55e",
                color: "#000",
                fontSize: 8,
                padding: "1px 4px",
                position: "absolute",
                top: -14,
                left: -1,
                borderRadius: 2,
              }}
            >
              ● TRACKED
            </span>
          </div>
        </div>
      </div>

      <div
        style={{
          background: "#18181b",
          borderRadius: 8,
          padding: 10,
          border: "1px solid #27272a",
        }}
      >
        <div className="flex-sb" style={{ marginBottom: 8 }}>
          <h3 style={{ margin: 0, fontSize: 13, color: "#fff" }}>
            📊 Timeline — {projectName}
          </h3>
          <div className="flex" style={{ gap: 4 }}>
            <button
              className="btn btn-sm btn-green"
              onClick={() => alert("Export: compiled video will be saved.")}
            >
              Export MP4
            </button>
            <button className="btn btn-sm btn-ghost">+ Track</button>
          </div>
        </div>
        {tracks.map((t, i) => (
          <div
            key={t.name}
            className="track"
            style={{ borderLeft: `3px solid ${t.color}`, opacity: t.locked ? 0.5 : 1 }}
          >
            <span style={{ flex: 1 }}>{t.name}</span>
            <span className="badge">{i === 0 ? "Anchor" : "Var " + i}</span>
            <span style={{ marginLeft: "auto", fontSize: 10, color: "#71717a" }}>
              {t.locked ? "🔒" : "🔓"}
            </span>
          </div>
        ))}
        <div className="timeline-bar" style={{ marginTop: 8 }}>
          <div
            className="fill"
            style={{ width: "35%", background: "linear-gradient(90deg,#4f46e5,#22c55e)" }}
          />
          <div className="thumb" style={{ left: "35%" }} />
        </div>
        <div className="flex-sb" style={{ marginTop: 4 }}>
          <span style={{ fontSize: 10, color: "#71717a" }}>Frame 001</span>
          <span style={{ fontSize: 10, color: "#71717a" }}>00:00:12 / 00:35:20</span>
        </div>
      </div>
    </div>
  );
}

function FaceIDTab({
  faceModels,
  setFaceModels,
  mutationTolerance,
  setMutationTolerance,
  anchorFrame,
  setAnchorFrame,
}: {
  faceModels: FaceModel[];
  setFaceModels: React.Dispatch<React.SetStateAction<FaceModel[]>>;
  mutationTolerance: number;
  setMutationTolerance: (n: number) => void;
  anchorFrame: number;
  setAnchorFrame: (n: number) => void;
}) {
  const active = faceModels[0];
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>👤 Face Database & Deepfake Model</h3>
        <div className="dropzone" style={{ marginBottom: 12 }}>
          📥 Drop face images/videos to train
        </div>
        <div className="flex" style={{ overflowX: "auto", paddingBottom: 4, marginBottom: 12 }}>
          {faceModels.map((f) => (
            <div
              key={f.id}
              className={"face-avatar" + (f.trained ? " active" : "")}
              title={`${f.name} - ${f.iters.toLocaleString()} iters`}
            >
              {f.img}
            </div>
          ))}
          <div
            className="face-avatar"
            style={{ border: "2px dashed #3f3f46", cursor: "pointer" }}
            title="Add new model"
          >
            +
          </div>
        </div>
        <div className="flex-c">
          <div className="flex-sb">
            <h4 style={{ fontSize: 12, margin: 0, color: "#fff" }}>Local Tensor Trainer</h4>
            <span className="badge">Active: {active.name}</span>
          </div>
          <p style={{ fontSize: 10, color: "#a1a1aa" }}>
            Iterations: {active.iters.toLocaleString()} · Loss: 0.023
          </p>
          <div style={{ height: 3, background: "#3f3f46", borderRadius: 2, overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: "65%",
                background: "#4f46e5",
                borderRadius: 2,
              }}
            />
          </div>
          <div className="flex" style={{ marginTop: 4 }}>
            <button
              className="btn btn-sm"
              style={{ flex: 1 }}
              onClick={() =>
                setFaceModels((prev) =>
                  prev.map((m, i) => (i === 0 ? { ...m, iters: m.iters + 500 } : m)),
                )
              }
            >
              ▶ Train +500
            </button>
            <button
              className="btn btn-sm btn-warn"
              style={{ flex: 1 }}
              onClick={() => alert("Face swap generation initialized")}
            >
              🔄 Generate Face Swap
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>🎯 AI Consistency Engine</h3>
        <p>Detects facial mutations across frames and forces restoration.</p>
        <div style={{ margin: "10px 0" }}>
          <div className="flex-sb" style={{ marginBottom: 4 }}>
            <label style={{ fontSize: 12 }}>Anchor Frame</label>
            <span style={{ fontSize: 11, color: "#4f46e5" }}>
              Frame {String(anchorFrame).padStart(3, "0")}
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={300}
            value={anchorFrame}
            onChange={(e) => setAnchorFrame(Number(e.target.value))}
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <div className="flex-sb">
            <label style={{ fontSize: 12 }}>Mutation Tolerance</label>
            <span style={{ fontSize: 11 }}>{mutationTolerance}%</span>
          </div>
          <div
            style={{
              height: 5,
              background: "linear-gradient(90deg,#22c55e,#eab308,#ef4444)",
              borderRadius: 3,
              position: "relative",
              marginTop: 4,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: `${mutationTolerance}%`,
                top: -3,
                width: 3,
                height: 11,
                background: "#fff",
                borderRadius: 1,
                transform: "translateX(-50%)",
              }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={mutationTolerance}
            onChange={(e) => setMutationTolerance(Number(e.target.value))}
            style={{ marginTop: 6 }}
          />
        </div>
        <button
          className="btn btn-warn"
          style={{ width: "100%" }}
          onClick={() => alert("🔁 Enforcing starting face sync across all frames")}
        >
          Enforce Starting Face Sync
        </button>
      </div>

      <div className="panel">
        <h3>🔄 Face Replacement Studio</h3>
        <div className="flex-c">
          <div className="flex-sb">
            <span style={{ fontSize: 12 }}>Source Face</span>
            <span style={{ fontSize: 11, color: "#4f46e5" }}>{active.name}</span>
          </div>
          <select defaultValue={active.name}>
            <option>{active.name} (Trained)</option>
            <option>{faceModels[1]?.name} (In Progress)</option>
          </select>
          <div className="flex" style={{ gap: 6, marginTop: 4 }}>
            <button className="btn btn-sm" style={{ flex: 1 }}>
              Replace Selected Faces
            </button>
            <button className="btn btn-sm btn-ghost" style={{ flex: 1 }}>
              Batch Process
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SyncTab({
  videos,
  setVideos,
}: {
  videos: Video[];
  setVideos: React.Dispatch<React.SetStateAction<Video[]>>;
}) {
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>📁 Multi-Video Frame Sync</h3>
        <p>Add multiple I2V outputs. AI compares frames and merges best movements.</p>
        <div className="dropzone" style={{ margin: "10px 0" }}>
          🎞️ Drop video files here
          <br />
          <span style={{ fontSize: 10 }}>Supports MP4, WEBM, MOV</span>
        </div>
        {videos.length === 0 ? (
          <p style={{ fontSize: 11, color: "#71717a", textAlign: "center" }}>
            No videos added yet
          </p>
        ) : (
          videos.map((v, idx) => (
            <div
              key={idx}
              style={{
                background: "#27272a",
                padding: "8px 10px",
                borderRadius: 5,
                marginBottom: 4,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>🎬</span>
              <span style={{ flex: 1, fontSize: 12 }}>{v.name}</span>
              <span className="badge">Analyzed</span>
              <span
                style={{ fontSize: 10, color: "#71717a", cursor: "pointer" }}
                onClick={() => setVideos((prev) => prev.filter((_, i) => i !== idx))}
              >
                ✕
              </span>
            </div>
          ))
        )}
        <div className="flex" style={{ marginTop: 8 }}>
          <button
            className="btn btn-sm"
            style={{ flex: 1 }}
            onClick={() =>
              setVideos((prev) => [...prev, { name: `render_${prev.length}.mp4` }])
            }
          >
            + Add Sample
          </button>
          <button
            className="btn btn-sm btn-green"
            style={{ flex: 1 }}
            disabled={videos.length < 2}
            onClick={() => alert("AI Frame Sync started")}
          >
            🔗 Sync All
          </button>
        </div>
      </div>

      <div className="panel">
        <h3>📊 Frame Comparison</h3>
        <div className="grid2">
          {[
            ["Anchor", "001"],
            ["Var 1", "001"],
            ["Var 2", "001"],
            ["Merged", "Result"],
          ].map(([a, b]) => (
            <div
              key={a}
              style={{
                background: "#000",
                borderRadius: 5,
                padding: 20,
                textAlign: "center",
                border: "1px solid #27272a",
              }}
            >
              <span style={{ fontSize: 11, color: "#52525b" }}>
                {a}
                <br />
                {b === "Result" ? "Result" : `Frame ${b}`}
              </span>
            </div>
          ))}
        </div>
        <div className="flex-sb" style={{ marginTop: 8 }}>
          <span style={{ fontSize: 10, color: "#71717a" }}>Similarity: 87.3%</span>
          <button className="btn btn-sm btn-warn">Auto Merge Frame</button>
        </div>
      </div>

      <div className="panel">
        <h3>🧑‍🤝‍🧑 Character Mapping</h3>
        <p>
          Select if videos contain same characters for accurate cross-video face matching.
        </p>
        <div style={{ display: "flex", gap: 12, margin: "8px 0" }}>
          <label style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <input type="radio" name="charMatch" defaultChecked /> Same Characters
          </label>
          <label style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <input type="radio" name="charMatch" /> Different Subjects
          </label>
        </div>
        <button className="btn btn-sm" style={{ width: "100%" }}>
          Match & Merge Frame Sequences
        </button>
      </div>
    </div>
  );
}

function BlurTab({
  intensity,
  setIntensity,
}: {
  intensity: number;
  setIntensity: (n: number) => void;
}) {
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>💧 Motion Tracking Blur</h3>
        <p>AI tracks subjects and applies blur that follows their movement.</p>
        <div style={{ margin: "10px 0" }}>
          <div className="flex-sb">
            <label style={{ fontSize: 12 }}>Blur Intensity</label>
            <span style={{ fontSize: 11, color: "#4f46e5" }}>{intensity}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            style={{ marginTop: 4 }}
          />
          <div className="flex" style={{ marginTop: 8, gap: 6 }}>
            <button className="btn btn-sm" style={{ flex: 1 }}>
              👤 Blur Faces
            </button>
            <button className="btn btn-sm btn-ghost" style={{ flex: 1 }}>
              👕 Blur Body
            </button>
            <button className="btn btn-sm btn-ghost" style={{ flex: 1 }}>
              🎯 Track & Blur
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <h3>🎭 Overlay & Mask Restore</h3>
        <p>Restore original subjects that were blurred while keeping edits on others.</p>
        <div className="flex-c" style={{ margin: "10px 0" }}>
          <div className="flex-sb">
            <span style={{ fontSize: 12 }}>📥 Mask Layer</span>
            <button className="btn btn-sm btn-ghost">Import Mask</button>
          </div>
          <div className="flex-sb">
            <span style={{ fontSize: 12 }}>🖼️ Original Layer</span>
            <button className="btn btn-sm btn-ghost">Import Original</button>
          </div>
          <div style={{ background: "#27272a", padding: 10, borderRadius: 5, marginTop: 4 }}>
            <div className="flex-sb">
              <span style={{ fontSize: 11 }}>Alpha Composite</span>
              <span className="badge">Ready</span>
            </div>
            <div
              style={{
                height: 3,
                background: "#3f3f46",
                borderRadius: 2,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: "100%",
                  background: "linear-gradient(90deg,#4f46e5,#ef4444,#22c55e)",
                }}
              />
            </div>
          </div>
          <button className="btn btn-warn" style={{ width: "100%", marginTop: 4 }}>
            🪄 Restore Original Subjects
          </button>
        </div>
      </div>

      <div className="panel">
        <h3>📋 Blur Tracks</h3>
        <div className="track" style={{ borderLeft: "3px solid #ef4444" }}>
          <span>🔴 Subject Face Blur</span>
          <span className="badge" style={{ marginLeft: "auto" }}>
            Tracking
          </span>
        </div>
        <div className="track" style={{ borderLeft: "3px solid #f97316" }}>
          <span>🟠 Background Blur</span>
          <span className="badge" style={{ marginLeft: "auto" }}>
            Static
          </span>
        </div>
        <div className="track" style={{ borderLeft: "3px solid #06b6d4" }}>
          <span>🔵 Mask Overlay</span>
          <span className="badge" style={{ marginLeft: "auto" }}>
            Active
          </span>
        </div>
      </div>
    </div>
  );
}

function CloudTab() {
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>🤗 Hugging Face Spaces</h3>
        <p>Connect HF models for image-to-video generation.</p>
        <div
          style={{
            margin: "10px 0",
            padding: "8px 10px",
            background: "#27272a",
            borderRadius: 5,
            fontSize: 11,
            color: "#a1a1aa",
          }}
        >
          🔒 HF credentials are stored server-side. Add the <code>HF_TOKEN</code>{" "}
          secret in project settings — never entered in the browser.
        </div>
        <select defaultValue="Stable Video Diffusion" style={{ marginTop: 4 }}>
          <option>Stable Video Diffusion</option>
          <option>I2VGen-XL</option>
          <option>Modelscope T2V</option>
        </select>
        <button className="btn btn-sm" style={{ width: "100%", marginTop: 6 }}>
          🚀 Run on HF Space
        </button>
      </div>

      <div className="panel">
        <h3>🧪 Google Colab GPU (Free)</h3>
        <p>Link Ngrok tunnel for remote tensor processing.</p>
        <div
          style={{
            margin: "10px 0",
            padding: "8px 10px",
            background: "#27272a",
            borderRadius: 5,
            fontSize: 11,
            color: "#a1a1aa",
          }}
        >
          🔒 Tunnel URLs are validated & allowlisted server-side to prevent SSRF.
          Configure <code>COLAB_TUNNEL_URL</code> as a project secret.
        </div>
        <div
          style={{
            background: "#27272a",
            padding: "8px 10px",
            borderRadius: 5,
            fontSize: 11,
          }}
        >
          <div className="flex-sb">
            <span>Status</span>
            <span style={{ color: "#22c55e" }}>● Disconnected</span>
          </div>
          <div className="flex-sb">
            <span>GPU Type</span>
            <span>T4 / V100</span>
          </div>
          <div className="flex-sb">
            <span>VRAM</span>
            <span>16 GB Available</span>
          </div>
        </div>
        <button className="btn btn-sm btn-ghost" style={{ width: "100%", marginTop: 6 }}>
          📋 Copy Colab Notebook URL
        </button>
      </div>

      <div className="panel">
        <h3>☁️ Cloud Storage Connectors</h3>
        <div className="flex-c">
          {[
            ["📦 AWS S3", true],
            ["📁 Google Drive", true],
            ["☁️ Dropbox", false],
          ].map(([label, border]) => (
            <div
              key={String(label)}
              className="flex-sb"
              style={{
                padding: "6px 0",
                borderBottom: border ? "1px solid #27272a" : "none",
              }}
            >
              <span style={{ fontSize: 12 }}>{label}</span>
              <button className="btn btn-sm btn-ghost">Connect</button>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3>⚙️ Global Processing Rules</h3>
        <div className="flex-sb" style={{ padding: "10px 0" }}>
          <span style={{ fontSize: 12 }}>🔒 End-to-End Encryption</span>
          <input type="checkbox" />
        </div>
      </div>
    </div>
  );
}

function LibraryTab({
  videos,
  setVideos,
  tracks,
}: {
  videos: Video[];
  setVideos: React.Dispatch<React.SetStateAction<Video[]>>;
  tracks: Track[];
}) {
  const projects = [
    { name: "Untitled", updated: "just now", frames: 412, status: "Draft" },
    { name: "Anchor Test 02", updated: "2h ago", frames: 1280, status: "Rendered" },
    { name: "Merge_v3", updated: "yesterday", frames: 860, status: "Rendered" },
  ];
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>🗂 Projects</h3>
        <p>All your drafts and rendered outputs in one place.</p>
        <div className="flex-c" style={{ marginTop: 8 }}>
          {projects.map((p) => (
            <div
              key={p.name}
              className="flex-sb"
              style={{
                background: "#27272a",
                padding: "10px 12px",
                borderRadius: 6,
                border: "1px solid #3f3f46",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 12, color: "#fff", fontWeight: 600 }}>
                  🎬 {p.name}
                </span>
                <span style={{ fontSize: 10, color: "#71717a" }}>
                  {p.frames} frames · {p.updated}
                </span>
              </div>
              <span className="badge">{p.status}</span>
            </div>
          ))}
        </div>
        <button className="btn btn-sm" style={{ width: "100%", marginTop: 10 }}>
          + New Project
        </button>
      </div>

      <div className="panel">
        <h3>🎞️ Imported Videos</h3>
        {videos.length === 0 ? (
          <p style={{ fontSize: 11, color: "#71717a", textAlign: "center" }}>
            No videos imported yet. Add them from Create → Sync.
          </p>
        ) : (
          videos.map((v, idx) => (
            <div
              key={idx}
              style={{
                background: "#27272a",
                padding: "8px 10px",
                borderRadius: 5,
                marginBottom: 4,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>🎬</span>
              <span style={{ flex: 1, fontSize: 12 }}>{v.name}</span>
              <span
                style={{ fontSize: 10, color: "#71717a", cursor: "pointer" }}
                onClick={() =>
                  setVideos((prev) => prev.filter((_, i) => i !== idx))
                }
              >
                ✕
              </span>
            </div>
          ))
        )}
      </div>

      <div className="panel">
        <h3>📊 Recent Tracks</h3>
        {tracks.map((t, i) => (
          <div
            key={t.name}
            className="track"
            style={{ borderLeft: `3px solid ${t.color}` }}
          >
            <span style={{ flex: 1 }}>{t.name}</span>
            <span className="badge">{i === 0 ? "Anchor" : "Var " + i}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileTab({
  advancedOpen,
  setAdvancedOpen,
}: {
  advancedOpen: boolean;
  setAdvancedOpen: (b: boolean) => void;
}) {
  return (
    <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 10 }}>
      <div className="panel">
        <h3>👋 Account</h3>
        <div className="flex" style={{ alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg,#4f46e5,#22c55e)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
            }}
          >
            🧑‍🎤
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>
              Guest User
            </span>
            <span style={{ fontSize: 11, color: "#71717a" }}>
              Sign in to sync projects
            </span>
          </div>
          <button
            className="btn btn-sm"
            style={{ marginLeft: "auto" }}
          >
            Sign in
          </button>
        </div>
      </div>

      <div className="panel">
        <h3>📊 Usage</h3>
        <div className="flex-sb" style={{ fontSize: 12 }}>
          <span>Renders this month</span>
          <span style={{ color: "#4f46e5" }}>12 / 50</span>
        </div>
        <div
          style={{
            height: 4,
            background: "#3f3f46",
            borderRadius: 2,
            marginTop: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: "24%",
              background: "#4f46e5",
            }}
          />
        </div>
      </div>

      <div className="panel">
        <div
          className="flex-sb"
          style={{ cursor: "pointer" }}
          onClick={() => setAdvancedOpen(!advancedOpen)}
        >
          <h3 style={{ margin: 0, border: "none", padding: 0 }}>
            ⚙️ Advanced Settings
          </h3>
          <span style={{ color: "#a1a1aa", fontSize: 14 }}>
            {advancedOpen ? "▾" : "▸"}
          </span>
        </div>
        <p style={{ marginTop: 6 }}>
          Model providers, GPU tunnels, storage connectors, encryption. Hidden
          by default — most users never need this.
        </p>
        {advancedOpen && (
          <div style={{ marginTop: 10 }}>
            <CloudTab />
          </div>
        )}
      </div>

      <div className="panel">
        <h3>ℹ️ About</h3>
        <p>DeepSync Studio · v0.1 · Installable Android build</p>
        <div className="flex" style={{ marginTop: 8 }}>
          <button className="btn btn-sm btn-ghost" style={{ flex: 1 }}>
            Privacy
          </button>
          <button className="btn btn-sm btn-ghost" style={{ flex: 1 }}>
            Terms
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = `
  #app *{margin:0;padding:0;box-sizing:border-box}
  #app{position:fixed;inset:0;background:#09090b;color:#d4d4d8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;display:flex;flex-direction:column;-webkit-tap-highlight-color:transparent}
  #topbar{display:flex;align-items:center;padding:8px 12px;background:#18181b;border-bottom:1px solid #27272a;gap:10px}
  #topbar h1{font-size:15px;font-weight:700;color:#fff;margin:0;flex-shrink:0}
  #main{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:64px}
  #subtabs{display:flex;gap:4px;padding:8px 10px 0;overflow-x:auto}
  .subtab{white-space:nowrap;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;background:#27272a;color:#a1a1aa;border:none;cursor:pointer;flex-shrink:0}
  .subtab.active{background:#4f46e5;color:#fff}
  #bottomnav{position:fixed;left:0;right:0;bottom:0;height:60px;background:#18181b;border-top:1px solid #27272a;display:flex;padding-bottom:env(safe-area-inset-bottom,0)}
  .navbtn{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:none;border:none;color:#71717a;cursor:pointer;padding:6px 0;transition:color .15s}
  .navbtn.active{color:#4f46e5}
  .navicon{font-size:20px;line-height:1}
  .navlbl{font-size:10px;font-weight:600}
  .panel{background:#18181b;border-radius:8px;border:1px solid #27272a;padding:14px;margin-bottom:0}
  .panel h3{font-size:13px;margin:0 0 8px 0;border-bottom:1px solid #27272a;padding-bottom:6px;color:#fff;font-weight:600}
  .panel p{font-size:11px;color:#a1a1aa}
  .panel h4{color:#fff}
  .btn{background:#4f46e5;color:#fff;border:none;padding:8px 14px;border-radius:5px;font-size:12px;font-weight:600;cursor:pointer}
  .btn:disabled{opacity:.4;cursor:not-allowed}
  .btn-sm{padding:6px 10px;font-size:11px}
  .btn-warn{background:#eab308;color:#000}
  .btn-danger{background:#ef4444;color:#fff}
  .btn-green{background:#22c55e;color:#000}
  .btn-ghost{background:#27272a;border:1px solid #3f3f46;color:#fff}
  input,select{background:#27272a;border:1px solid #3f3f46;color:#fff;padding:7px 10px;border-radius:5px;font-size:12px;width:100%;outline:none;font-family:inherit}
  input:focus,select:focus{border-color:#4f46e5}
  input[type=range]{width:100%;accent-color:#4f46e5;height:4px;padding:0;background:#3f3f46;border-radius:2px;-webkit-appearance:none}
  input[type=checkbox],input[type=radio]{accent-color:#4f46e5;width:18px;height:18px;padding:0;width:auto}
  .flex{display:flex;gap:8px}
  .flex-c{display:flex;flex-direction:column;gap:8px}
  .flex-sb{display:flex;justify-content:space-between;align-items:center}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .badge{background:#27272a;padding:2px 8px;border-radius:10px;font-size:10px;color:#d4d4d8}
  .dropzone{border:2px dashed #3f3f46;padding:20px;text-align:center;border-radius:6px;color:#a1a1aa;font-size:12px}
  .face-avatar{width:48px;height:48px;background:#27272a;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:22px}
  .face-avatar.active{outline:2px solid #4f46e5;outline-offset:2px}
  .track{background:#27272a;height:36px;border-radius:4px;display:flex;align-items:center;padding:0 10px;font-size:11px;margin-bottom:5px;gap:8px}
  .timeline-bar{height:4px;background:#3f3f46;border-radius:2px;position:relative;margin:6px 0}
  .timeline-bar .fill{height:100%;border-radius:2px}
  .timeline-bar .thumb{position:absolute;top:-4px;width:12px;height:12px;background:#fff;border-radius:50%;margin-left:-6px}
  #main > div { padding-bottom: 20px; }
`;