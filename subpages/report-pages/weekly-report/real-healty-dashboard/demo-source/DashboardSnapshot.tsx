import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "../../../src/robot_agent/web/src/App";
import snapshot from "snapshot-data";

function Snapshot() {
  const [, render] = useState(0);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const navigate = () => render(n => n + 1);
    const action = (event: CustomEvent) => setNotice(JSON.stringify(event.detail, null, 2));
    window.addEventListener("hashchange", navigate);
    window.addEventListener("snapshot-action", action);
    return () => {
      window.removeEventListener("hashchange", navigate);
      window.removeEventListener("snapshot-action", action);
    };
  }, []);
  return <>
    <div className="snapshot-bar">
      <span>Offline snapshot · {new Date(snapshot.captured_at).toLocaleString("ja-JP", {timeZone: "Asia/Tokyo", hour12: false})} JST</span>
      <span>操作は送信されません / No commands are sent</span>
    </div>
    <App />
    {notice && <div className="snapshot-notice" role="status">
      <strong>Offline / 未送信</strong>
      <button type="button" className="secondary" onClick={() => setNotice("")} title="Close / 閉じる" aria-label="Close offline notice">×</button>
      <pre>{notice}</pre>
    </div>}
  </>;
}

createRoot(document.getElementById("root")!).render(<Snapshot />);
