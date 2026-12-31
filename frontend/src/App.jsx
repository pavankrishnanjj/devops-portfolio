import { useEffect, useState } from "react";
import { getVersion } from "./api.js";
import Attendance from "./Attendance.jsx";
import Projects from "./Projects.jsx";
import Contact from "./Contact.jsx";

export default function App() {
  const [version, setVersion] = useState("");

  useEffect(() => {
    getVersion().then((data) => setVersion(data.version.slice(0, 7))).catch(() => {});
  }, []);

  return (
    <>
      <header>
        <a className="name" href="#top">Pavan Krishnan J J</a>
        <nav>
          <a href="#projects">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="intro">
          <h1>I build tools for the small annoyances of college life.</h1>
          <p>
            I'm a computer science student at Amal Jyothi College of Engineering,
            class of 2029. The first annoyance was attendance. Try it with your
            own numbers.
          </p>
        </section>
        <Attendance />
        <Projects />
        <section className="about" id="about">
          <h2>What I work with</h2>
          <div>
            <p>
              I write Python and JavaScript. I've built full-stack web apps with
              React, Express and MongoDB, and shipped them with Docker, GitHub
              Actions and AWS.
            </p>
            <p>
              I'm studying data structures in Python now, with machine learning in
              PyTorch next. I'm looking for an internship in web development,
              DevOps or applied AI in 2027.
            </p>
          </div>
        </section>
        <Contact />
      </main>

      <footer>
        <a href="https://github.com/pavankrishnanjj">GitHub</a>
        <a href="https://www.linkedin.com/in/pavan-krishnan-jj-a8606335b">LinkedIn</a>
        {version && <span>Running version {version}</span>}
      </footer>
    </>
  );
}
