import { useState } from "react";
import { sendMessage } from "./api.js";

export default function Contact() {
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("sending");
    setError("");
    try {
      await sendMessage(Object.fromEntries(new FormData(form)));
      form.reset();
      setState("sent");
    } catch (e) {
      setError(e.message);
      setState("idle");
    }
  }

  return (
    <section id="contact">
      <h2>Contact</h2>
      <form className="contact" onSubmit={submit}>
        <label>Name<input name="name" required maxLength="80" autoComplete="name" /></label>
        <label>Email<input name="email" type="email" required maxLength="120" autoComplete="email" /></label>
        <label className="wide">Message<textarea name="message" required maxLength="1000" rows="5" /></label>
        <button disabled={state === "sending"}>
          {state === "sending" ? "Sending message" : "Send message"}
        </button>
        <p role="status" className={error ? "error" : ""}>
          {error || (state === "sent" && "Message sent. I'll reply by email.")}
        </p>
      </form>
    </section>
  );
}
