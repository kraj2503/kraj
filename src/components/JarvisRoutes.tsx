"use client";

import { useState } from "react";
import { ROUTES } from "./content";

/** Pick a question and see which agents handle it. */
export default function JarvisRoutes() {
  const [id, setId] = useState(ROUTES[0].id);
  const route = ROUTES.find((r) => r.id === id)!;

  return (
    <div className="routes">
      <div className="segments" role="group" aria-label="Kind of question">
        {ROUTES.map((r) => (
          <button key={r.id} aria-pressed={r.id === id} onClick={() => setId(r.id)}>
            {r.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <p className="question">“{route.question}”</p>
        <ol className="stages" key={route.id}>
          {route.stages.map((stage, i) => (
            <li key={i} className={stage.length > 1 ? "parallel" : undefined}>
              {stage.length > 1 && <span className="together">These two run at the same time</span>}
              {stage.map((agent) => (
                <div key={agent.name}>
                  <strong>{agent.name}</strong>
                  <p>{agent.text}</p>
                </div>
              ))}
            </li>
          ))}
        </ol>
        <p className="result">{route.result}</p>
      </div>
    </div>
  );
}
