import { useEffect, useState } from "react";
import { getProjects } from "./api.js";

export default function Projects() {
  const [tech, setTech] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    getProjects(tech)
      .then((d) => { if (current) { setData(d); setError(""); } })
      .catch((e) => { if (current) setError(e.message); });
    return () => { current = false; };
  }, [tech]);

  return (
    <section id="projects">
      <h2>Projects</h2>
      <div>
        {error && <p className="error" role="alert">{error}</p>}
        {data && (
          <div className="filters" role="group" aria-label="Filter projects by technology">
            {["", ...data.tech].map((t) => (
              <button key={t} aria-pressed={t === tech} onClick={() => setTech(t)}>
                {t || "All"}
              </button>
            ))}
          </div>
        )}
        {data?.projects.map((p) => (
          <article key={p.name}>
            <h3>{p.link ? <a href={p.link}>{p.name}</a> : p.name}</h3>
            <p>{p.summary}</p>
            <p className="meta">{p.status}. {p.tech.join(", ")}.</p>
          </article>
        ))}
      </div>
    </section>
  );
}
