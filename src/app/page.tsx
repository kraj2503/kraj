import CopyEmail from "@/components/CopyEmail";
import HomeAI from "@/components/HomeAI";
import JarvisRoutes from "@/components/JarvisRoutes";
import Stack from "@/components/Stack";
import { EMAIL, JOBS, LEARNING, LINKS, MORE_WORK } from "@/components/content";

export default function Home() {
  return (
    <>
      <nav aria-label="Main">
        <a href="#top">Kshitiz Raj</a>
        <a href="#agents">Stack</a>
        <a href="#work">Work</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
      </nav>
      <main>
        <Stack />

        <div className="page">
          <HomeAI />

          <section className="jarvis">
            <div className="intro">
              <h2>Jarvis</h2>
              <p className="lead">
                A multi-agent assistant that sends each question to the right specialists. Every
                agent has one job and a list of things it must never do. Pick a question to see who
                handles it.
              </p>
              <ul className="tools" aria-label="Built with">
                <li>Python</li>
                <li>Google ADK</li>
                <li>FastAPI</li>
                <li>Pinecone</li>
                <li>MCP</li>
              </ul>
              <a className="plain" href="https://github.com/kraj2503/jarvis">
                View Jarvis on GitHub
              </a>
            </div>
            <JarvisRoutes />
          </section>

          <section className="projects" aria-label="More projects">
            <article>
              <h3>WorkSync</h3>
              <p>
                Workflow automation: when a webhook fires, WorkSync runs the steps you chose, such as
                an email or a Slack message. Each run is saved to an outbox in PostgreSQL before it
                reaches Kafka, and a worker commits its place only after the step is done.
              </p>
              <ul className="tools" aria-label="Built with">
                <li>Kafka</li>
                <li>PostgreSQL</li>
                <li>Prisma</li>
                <li>Express</li>
                <li>Next.js</li>
              </ul>
              <a className="plain" href="https://github.com/kraj2503/WorkSync">
                View WorkSync on GitHub
              </a>
            </article>
            <article>
              <h3>Tradosphere</h3>
              <p>
                A crypto exchange you can trade on with pretend money. The API and the matching
                engine are separate services joined by a Redis queue, a bot makes the market, and
                prices stream to live charts over WebSockets.
              </p>
              <ul className="tools" aria-label="Built with">
                <li>TypeScript</li>
                <li>Redis</li>
                <li>TimescaleDB</li>
                <li>WebSockets</li>
                <li>Docker</li>
              </ul>
              <a className="plain" href="https://github.com/kraj2503/Exchange">
                View Tradosphere on GitHub
              </a>
            </article>
          </section>

          <section aria-label="Smaller projects">
            <ul className="list">
              {MORE_WORK.map((p) => (
                <li key={p.name}>
                  <a href={p.href}>
                    <strong>{p.name}</strong>
                    <span>{p.text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section id="experience">
            <h2>Experience</h2>
            <div className="jobs">
              {JOBS.map((job) => (
                <article key={job.title}>
                  <div>
                    <h3>{job.title}</h3>
                    <p>{job.dates}</p>
                  </div>
                  <ul>
                    {job.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              ))}
              <article>
                <h3>Education and certifications</h3>
                <dl>
                  {LEARNING.map((l) => (
                    <div key={l.name}>
                      <dt>{l.name}</dt>
                      <dd>{l.detail}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>
          </section>

          <footer id="contact">
            <h2>Building something with agents? Write to me.</h2>
            <a className="email" href={`mailto:${EMAIL}`}>
              {EMAIL}
            </a>
            <div className="row">
              <CopyEmail />
              {LINKS.map((l) => (
                <a className="plain" key={l.label} href={l.href}>
                  {l.label}
                </a>
              ))}
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
