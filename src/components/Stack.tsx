"use client";

import { useEffect, useRef, useState } from "react";
import { LAYERS } from "./content";
import type { SceneState } from "./scene";

type Note = { title: string; text: string; small?: string; gate?: boolean };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The hero and the six layers. One fixed canvas sits behind them. */
export default function Stack() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const decide = useRef<(ok: boolean) => void>(() => {});
  const scene = useRef<SceneState>({ layer: -1, running: false, ball: null, visible: true });
  const [note, setNote] = useState<Note | null>(null);
  const [running, setRunning] = useState(false);

  // Which section is in view decides which slab is open and the page colour.
  useEffect(() => {
    const el = root.current!;
    const sections = Array.from(el.querySelectorAll("section"));
    const read = () => {
      const middle = innerHeight * 0.55;
      const passed = sections.filter((s) => s.getBoundingClientRect().top <= middle).length;
      const layer = Math.max(0, passed - 1) - 1;
      scene.current.layer = layer;
      scene.current.visible = el.getBoundingClientRect().bottom > 0;
      document.body.dataset.layer = String(layer);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
      delete document.body.dataset.layer;
    };
  }, []);

  // Three.js loads after the text, and the page still reads well if WebGL is missing.
  useEffect(() => {
    let dispose = () => {};
    let cancelled = false;
    import("./scene")
      .then(({ createScene }) => {
        if (cancelled || !canvas.current) return;
        dispose = createScene(canvas.current, scene.current, (i) =>
          document.getElementById(LAYERS[i].id)?.scrollIntoView(),
        );
        canvas.current.dataset.ready = "";
      })
      .catch((error) => console.error("3D scene unavailable", error));
    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  async function step(ball: number, title: string, text: string) {
    scene.current.ball = ball;
    setNote({ title, text });
    await wait(1800);
  }

  async function send() {
    const s = scene.current;
    setRunning(true);
    s.running = true;
    await step(0, "Agents", "You ask: is this project at risk? The root agent plans the work.");
    await step(1, "Memory", "It recalls what it already knows about the project.");
    s.ball = 0;
    setNote({ title: "Agents", text: "The agent wants to read live project data. It needs your approval.", gate: true });
    const approved = await new Promise<boolean>((resolve) => (decide.current = resolve));
    if (approved) {
      await step(4, "Services", "The job is queued, and a worker fetches the data.");
      await step(2, "Models", "The classifier scores the project.");
      s.ball = 3;
      setNote({ title: "Amber", text: "Two milestones slipped, budget is on track.", small: "Simulated request with sample data." });
    } else {
      setNote({ title: "Stopped", text: "Nothing was read. That is what the gate is for.", small: "Simulated request." });
    }
    await wait(1400);
    s.running = false;
    s.ball = null;
    setRunning(false);
  }

  const phase = running ? "ran running" : note ? "ran" : "";

  return (
    <div className="stack" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <section id="top" className={phase}>
        <div>
          <h1>I build AI agents, and the full stack they run on.</h1>
          <p className="lead">
            I’m Kshitiz Raj, an AI and full-stack engineer. Scroll to take my work apart, or send a
            request through it.
          </p>
          <div className="row actions">
            <button onClick={send} disabled={running}>
              {note && !running ? "Send Another Request" : "Send a Request"}
            </button>
            <a className="plain" href="#agents">
              Open the Stack
            </a>
          </div>
          <div className="run" aria-live="polite">
            {note && (
              <>
                <p>
                  <strong>{note.title}</strong>
                  {note.text}
                </p>
                {note.small && <small>{note.small}</small>}
                {note.gate && (
                  <div className="row">
                    <button onClick={() => decide.current(true)}>Approve</button>
                    <button className="second" onClick={() => decide.current(false)}>
                      Decline
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
      {LAYERS.map((layer) => (
        <section id={layer.id} key={layer.id}>
          <div>
            <h2>{layer.name}</h2>
            <p className="lead">{layer.text}</p>
            {layer.figure && <p className="figure">{layer.figure}</p>}
            <ul className="tools" aria-label={`${layer.name} tools`}>
              {layer.tools.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}
