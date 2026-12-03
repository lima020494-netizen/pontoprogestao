import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function OperationalApp({ mode }: { mode: "gestor" | "quiosque" }) {
  const base = `/vip-ponto.html?v=20261104-revisao&modo=${mode}`;
  const [src, setSrc] = useState(base);
  const [loading, setLoading] = useState(true);
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (!loading) return;
    // Old Android WebViews can finish loading the frame before React attaches onLoad.
    const check = () => {
      try { if (frameRef.current?.contentDocument?.readyState === "complete" && frameRef.current.contentWindow?.location.href !== "about:blank") setLoading(false); } catch { /* cross-origin */ }
    };
    check();
    const poll = window.setInterval(check, 500);
    return () => window.clearInterval(poll);
  }, [loading, attempt]);
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    setSrc(`${base}${query.get("suporte") === "1" ? "&suporte=1" : ""}${window.location.hash}`);
  }, [base]);
  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(() => setSlow(true), 12000);
    return () => window.clearTimeout(timer);
  }, [loading, attempt]);
  return <>
    <iframe ref={frameRef} key={attempt} src={src} title={mode === "gestor" ? "Gestor — Ponto Pro Gestão" : "Quiosque — Ponto Pro Gestão"} allow="bluetooth" className="operational-frame" onLoad={() => setLoading(false)} />
    {loading && <div className="operational-opening" role="status" aria-live="polite">
      <img src={mode === "gestor" ? "/icon-gestor.png" : "/icon-quiosque.png"} alt="" width="88" height="88" />
      <strong>Ponto Pro Gestão</strong>
      <span>{slow ? "A conexão está demorando." : mode === "gestor" ? "Abrindo Gestor…" : "Abrindo Quiosque…"}</span>
      {slow ? <Button variant="outline" onClick={() => { setSlow(false); setLoading(true); setAttempt(value => value + 1); }}>Tentar novamente</Button> : <span className="operational-opening-progress" aria-hidden="true" />}
    </div>}
  </>;
}