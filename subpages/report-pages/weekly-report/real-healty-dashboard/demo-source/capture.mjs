// Explicit read-only capture. Never sends a WebSocket command.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const directory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../health-dashboard-demo-assets/6f2f5680cbf1");
const topics = {};
const capturedAt = new Date().toISOString();
await new Promise((resolve, reject) => {
  const socket = new WebSocket("ws://127.0.0.1:8765/ws");
  const timer = setTimeout(() => { socket.close(); resolve(); }, 5000);
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    // Retain first received state, avoiding mixed mission transitions.
    if (!(message.topic in topics)) topics[message.topic] = message.data;
  };
  socket.onerror = () => { clearTimeout(timer); socket.close(); reject(Error("Read-only Dashboard capture failed")); };
});
for (const topic of ["/agent/mission_state", "/agent/health_dashboard_state", "/agent/recovery_state", "/agent/human_report"])
  if (!topics[topic]) throw Error(`Missing ${topic}`);
const mission = JSON.parse(topics["/agent/mission_state"]);
if (mission.mission_id !== "6f2f5680cbf1") throw Error(`Mission changed to ${mission.mission_id}; review before replacing the example`);
const report = JSON.parse(topics["/agent/human_report"]);
if (report.mission_id !== mission.mission_id) throw Error("Human report belongs to another mission");
const url = new URL(report.report_url, "http://127.0.0.1:8765");
if (url.origin !== "http://127.0.0.1:8765" || url.pathname !== "/report") throw Error("Unexpected report URL");
const response = await fetch(url);
if (!response.ok) throw Error(`Report HTTP ${response.status}`);
const reportHtml = await response.text();
const configResponse = await fetch("http://127.0.0.1:8765/api/config");
if (!configResponse.ok) throw Error("Config unavailable");
fs.mkdirSync(directory, { recursive: true });
fs.writeFileSync(path.join(directory, "dashboard-capture.json"), JSON.stringify({ captured_at: capturedAt, topics, config: await configResponse.json() }, null, 2) + "\n");
fs.writeFileSync(path.join(directory, "human-report.html"), reportHtml);
const recovery = JSON.parse(topics["/agent/recovery_state"]);
console.log(JSON.stringify({ captured_at: capturedAt, mission_id: mission.mission_id, topics: Object.keys(topics), recovery_keys: Object.keys(recovery) }));
