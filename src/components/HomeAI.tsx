"use client";

import { useState } from "react";
import { HOME_AI, MEMORY_CHECKS } from "./content";

/** The feature project, with a small replay of its memory rules. */
export default function HomeAI() {
  const [picked, setPicked] = useState(1);
  const check = MEMORY_CHECKS[picked];

  return (
    <section id="work" className="home">
      <div className="home-top">
        <div>
          <h2>Home AI</h2>
          <p className="lead">
            My own AI assistant, running on a computer at home. Chat and memory use local models,
            so no conversation goes to a cloud model.
          </p>
          <ul className="tools" aria-label="Built with">
            <li>LangGraph</li>
            <li>Ollama</li>
            <li>FastAPI</li>
            <li>PostgreSQL</li>
            <li>Python</li>
          </ul>
          <a className="plain" href="https://github.com/kraj2503/local-ai-server">
            View Home AI on GitHub
          </a>
        </div>
        <div className="checks">
          <h3>What would it remember?</h3>
          <div className="choices" role="group" aria-label="Something you tell Home AI">
            {MEMORY_CHECKS.map((m, i) => (
              <button key={m.said} aria-pressed={i === picked} onClick={() => setPicked(i)}>
                {m.said}
              </button>
            ))}
          </div>
          <p className="verdict" aria-live="polite">
            <strong>{check.verdict}</strong>
            {check.why}
          </p>
        </div>
      </div>
      <dl>
        {HOME_AI.map((f) => (
          <div key={f.name}>
            <dt>{f.name}</dt>
            <dd>{f.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
