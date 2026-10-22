// Rebuild from workspace root: node todo-my/dashboard/demo-source/build.mjs
// Uses web/node_modules after npm ci in src/robot_agent/web.
// Offline export only: no ROS, Dashboard socket, or model API connection.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const web = path.join(root, "src/robot_agent/web");
const require = createRequire(path.join(web, "package.json"));
const { build } = require("esbuild");
const id = "6f2f5680cbf1";
const session = "debug-output/sessions/20261012T115104Z-b8a37fd1";
const reportPath = `${session}/missions/${id}/human-report-${id}.json`;
const report = JSON.parse(fs.readFileSync(path.join(root, reportPath), "utf8"));
const selection = report.evidence_refs.selection;
const jevPath = `${session}/agent/jev_calls.jsonl`;
const calls = fs.readFileSync(path.join(root, jevPath), "utf8").trim().split("\n")
  .map(JSON.parse).filter(c => Date.parse(c.time) >= Date.parse(selection.start)
    && Date.parse(c.time) <= Date.parse(selection.end));
if (calls.length !== report.mission.jev_trace_total.calls) throw Error("JEV time window/count mismatch");
const assetsName = `health-dashboard-demo-assets/${id}`;
const assets = path.resolve(here, "..", assetsName);
fs.mkdirSync(path.join(assets, "images"), { recursive: true });
const capturePath = path.join(assets, "dashboard-capture.json");
const capture = JSON.parse(fs.readFileSync(capturePath, "utf8"));
const topic = name => {
  const value = capture.topics[name];
  if (value == null) return null;
  try { return JSON.parse(value); } catch { return value; }
};
if (topic("/agent/mission_state").mission_id !== id) throw Error("Captured mission mismatch");
const hashes = [];
const sha = p => createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const images = new Map();
function imagePath(original) {
  if (images.has(original)) return images.get(original);
  const source = path.resolve(original);
  if (!source.startsWith(path.join(root, "debug-output/perception", id))) throw Error(`Unexpected image: ${original}`);
  const filename = `${String(images.size + 1).padStart(2, "0")}-${path.basename(source)}`;
  const local = `${assetsName}/images/${filename}`;
  fs.copyFileSync(source, path.join(assets, "images", filename));
  images.set(original, local);
  hashes.push({ source: path.relative(root, source), file: local, sha256: sha(source) });
  return local;
}
function relocate(value) {
  if (typeof value === "string" && value.startsWith(`${root}/debug-output/perception/`) && /\.(png|jpe?g|webp)$/i.test(value)) return imagePath(value);
  if (Array.isArray(value)) return value.map(relocate);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, relocate(v)]));
  return value;
}
const mission = structuredClone(topic("/agent/mission_state"));
mission.mission_id = id;
// The compact report stores captures as artifact paths, not top-level observations.
for (const result of mission.skill_results) {
  if (result.skill_name !== "search_at_place") continue;
  result.observations ??= (result.artifacts || []).filter(p => /\/observation_\d+\.jpg$/.test(p))
    .map(image_path => ({ image_path, scan_band: `${result.metrics.query} / ${path.basename(image_path, ".jpg")}` }));
}
if (mission.jev_trace.calls.length !== calls.length) throw Error("Trace correlation mismatch");
const health = topic("/agent/health_state");
const heartbeat = topic("/agent/mission_events");
const localization = health?.components?.localization;
const dashboard = {
  // 'connected' is the recorded transport state; the rendered badge says OFFLINE.
  connectionStatus: "connected", missionState: mission, healthState: health,
  healthDashboardState: topic("/agent/health_dashboard_state"),
  healthDashboardReceivedAt: Date.parse(capture.captured_at),
  realRobotState: topic("/agent/real_robot_state"), recoveryState: topic("/agent/recovery_state"),
  humanReportState: { ...topic("/agent/human_report"), report_url: `${assetsName}/human-report.html` },
  navigationProgress: topic("/agent/navigation_progress"), navigationRouteState: topic("/agent/navigation_route_state"),
  missionEvents: report.mission_events, eventsTimeline: report.mission_events,
  robotMode: topic("/robot_mode"), safetyStatus: topic("/safety_status"),
  agentStatus: topic("/agent/status"), humanPrompt: topic("/agent/human_prompt"),
  localizationWarning: heartbeat?.payload?.localization_warning || localization?.summary || "UNKNOWN",
  stationaryDriftM: Number(heartbeat?.payload?.stationary_drift_m ?? localization?.details?.stationary_drift_m ?? 0).toFixed(3),
  receivedPending: false, pendingCommandText: "",
  cameraPanAngle: topic("/chokudomotor/angle"), cameraTiltAngle: topic("/cameraswingmotor/angle"),
  liftPosition: topic("/lift/position"), liftState: topic("/lift/state") || "UNKNOWN",
  joySourceStatus: capture.topics["/joy/source_status"], armState: topic("/arm/dashboard_state"),
  agentModeState: topic("/agent/mode_state"),
};
const snapshot = relocate({
  dashboard, captured_at: capture.captured_at, config: capture.config,
  mission, events: report.mission_events, health: report.health_summary.dashboard,
  recovery: report.current_situation, recovery_history: report.recovery_history,
  created_at: report.created_at, closed_at: report.closed_at,
  session_id: report.session_id, testCommands: capture.config.mission_test_commands,
  api: calls.map(c => ({ time: c.time, stage: c.stage, provider: c.provider, model: c.response_raw.model || c.model,
    latency_ms: c.latency_ms, stage_goal: c.request.state.stage_goal,
    questions: c.request.questions, answers: c.response_raw.answers, usage: c.response_raw.usage })),
});
const manifest = {
  mission_id: id, session_id: report.session_id, selection,
  dashboard_captured_at: capture.captured_at,
  dashboard_source: "Read-only GET /ws initial states, /api/config, and /report from http://127.0.0.1:8765",
  sources: [reportPath, jevPath, `${session}/agent/skill_events.jsonl`,
    "src/robot_agent/web/src/App.tsx", "src/robot_agent/web/src/styles.css",
    "src/robot_agent/web/src/components/MissionPanel.tsx", "src/robot_agent/web/src/components/MissionProgress.tsx",
    "src/robot_agent/web/src/components/RecoveryPanel.tsx", "src/robot_agent/web/src/components/ReadinessPanel.tsx",
    "src/robot_agent/web/src/components/HealthDashboard.tsx",
    path.relative(root, capturePath), path.relative(root, path.join(assets, "human-report.html"))]
    .map(p => ({ path: p, sha256: sha(path.join(root, p)) })),
  images: hashes,
  limitations: ["Historical snapshot, not a live health probe",
    "Full Health/Recovery/control states are from dashboard_captured_at, not the earlier mission completion time",
    "Recovery buttons retain the original layout; clicks only display an offline notice, without simulating recovery or publishing commands",
    "Readiness/health ages are frozen at capture time; speech, robot control and Foxglove network operations are disabled",
    "Navigation completion_class=task_tolerance, not strict Nav2 success", "Reported car matches also include bus/truck; labels retained without correction",
    "Capture paths projected into observations for the existing gallery; no new detections or observations generated",
    "The stored recognition-contract tokens were redacted upstream; not reconstructed",
    "Arm result proves recorded sim completion, not real hardware validation"],
};
fs.writeFileSync(path.join(assets, "snapshot.json"), JSON.stringify(snapshot, null, 2) + "\n");
fs.writeFileSync(path.join(assets, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
const result = await build({
  entryPoints: [path.join(here, "DashboardSnapshot.tsx")], bundle: true, write: false,
  minify: true, format: "iife", jsx: "automatic", nodePaths: [path.join(web, "node_modules")],
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [{ name: "offline-snapshot", setup(b) {
    b.onResolve({ filter: /^snapshot-data$/ }, () => ({ path: "snapshot", namespace: "fixture" }));
    b.onLoad({ filter: /.*/, namespace: "fixture" }, () => ({ contents: JSON.stringify(snapshot), loader: "json" }));
    b.onLoad({ filter: /useDashboardSocket\.ts$/ }, () => ({ loader: "ts", contents: `
      import snapshot from "snapshot-data";
      const notice = (action, payload) => window.dispatchEvent(new CustomEvent("snapshot-action", { detail: { action, payload } }));
      export function useDashboardSocket() {
        return { ...snapshot.dashboard,
          sendCommand: text => notice("command", text), sendCancel: () => notice("cancel_all"),
          sendRecoveryCommand: command => notice("recovery_command", command),
          sendRealRobotCommand: command => notice("real_robot_command", command),
          sendJoyState: () => {}, sendJoyControl: action => notice("joy_control", action),
          sendArmCommand: command => notice("arm_command", command), sendAgentMode: mode => notice("agent_mode", mode),
          sendMissionControl: command => notice("mission_control", command), sendJson: command => notice("command", command),
        };
      }` }));
    b.onLoad({ filter: /useSpeechRecognition\.ts$/ }, () => ({ loader: "ts", contents: `
      import { useState } from "react";
      export function useSpeechRecognition() {
        const [lang, setLang] = useState("ja-JP");
        return { supported: true, listening: false, lang, setLang,
          toggle: () => window.dispatchEvent(new CustomEvent("snapshot-action", {detail:{action:"speech_input"}})) };
      }` }));
    b.onLoad({ filter: /(?:App|HealthPanel|HealthDashboard|ReadinessPanel)\.tsx$/ }, args => {
      let source = fs.readFileSync(args.path, "utf8");
      source = source.replaceAll('href="/"', 'href="#agent"').replaceAll('href="/arm"', 'href="#arm"')
        .replaceAll('href="/health"', 'href="#health"').replace('`/health#${domain}`', '`#health/${domain}`');
      if (args.path.endsWith("/HealthPanel.tsx")) source = source.replace(' : "/health"', ' : "#health"');
      if (args.path.endsWith("/App.tsx")) {
        source = 'import snapshot from "snapshot-data";\n' + source;
        source = source.replace('fetch("/api/config")', 'Promise.resolve({json: () => Promise.resolve({...snapshot.config, default_command: snapshot.mission.user_text, foxglove_ui_enabled: false})})')
          .replaceAll("window.location.pathname", '(window.location.hash.startsWith("#health") ? "/health" : window.location.hash.startsWith("#arm") ? "/arm" : "/")')
          .replace(/\n(\s*)\{data\.connectionStatus\}/g, "\n$1OFFLINE SNAPSHOT");
      }
      if (args.path.endsWith("/HealthDashboard.tsx")) {
        source = source.replace('{connectionStatus}', 'OFFLINE SNAPSHOT')
          .replace('replace(/^#/, "")', 'replace(/^#health\\/?/, "")')
          .replace('`#${domainId}`', '`#health/${domainId}`');
      }
      if (args.path.endsWith("/HealthDashboard.tsx") || args.path.endsWith("/ReadinessPanel.tsx"))
        source = source.replaceAll("Date.now()", String(Date.parse(capture.captured_at)));
      return { contents: source, loader: "tsx" };
    });
    b.onLoad({ filter: /missionLogic\.ts$/ }, args => {
      const source = fs.readFileSync(args.path, "utf8");
      const original = 'return `/artifact?path=${encodeURIComponent(path)}`;';
      if (!source.includes(original)) throw Error("Artifact adapter changed; review offline export");
      return { contents: source.replace(original, "return path;"), loader: "ts" };
    });
  } }],
});
const css = fs.readFileSync(path.join(web, "src/styles.css"), "utf8") + "\n" + fs.readFileSync(path.join(here, "snapshot.css"), "utf8");
const script = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' file: data:; connect-src 'none'; font-src 'self'; base-uri 'none'; form-action 'none'">
<title>Robot Harness Dashboard | Recorded Mission ${id}</title><style>${css}</style></head>
<body><div id="root"></div><noscript>JavaScript is required to view this offline snapshot.</noscript><script>${script}</script></body></html>\n`;
fs.writeFileSync(path.resolve(here, "../health-dashboard-demo.html"), html);
console.log(JSON.stringify({ mission: id, calls: calls.length, images: images.size, output_bytes: Buffer.byteLength(html) }));
