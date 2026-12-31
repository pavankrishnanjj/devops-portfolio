import { useEffect, useState } from "react";
import { checkAttendance } from "./api.js";

const FIELDS = [
  ["conducted", "Classes held"],
  ["attended", "Classes attended"],
  ["target", "Target %"],
];
const MAX_CELLS = 120;

function answer({ can_skip, must_attend }) {
  if (must_attend === null) return "100% is out of reach once you've missed a class.";
  if (must_attend > 0)
    return `Attend the next ${must_attend} ${must_attend === 1 ? "class" : "classes"} without a miss.`;
  if (can_skip === 0) return "You're on target, but you can't miss the next one.";
  return `You can skip ${can_skip} ${can_skip === 1 ? "class" : "classes"}.`;
}

// One cell per class, like a page of the attendance register.
function Register({ attended, conducted, result }) {
  const extra = result.can_skip || result.must_attend || 0;
  if (conducted + extra > MAX_CELLS) return null;
  const nextKind = result.can_skip ? "skip" : "attend";
  const kinds = [
    ...Array(attended).fill("present"),
    ...Array(conducted - attended).fill("absent"),
    ...Array(extra).fill(nextKind),
  ];
  return (
    <>
      <div className="register" aria-hidden="true">
        {kinds.map((kind, i) => <i key={i} className={kind} />)}
      </div>
      <ul className="key" aria-hidden="true">
        <li><i className="present" />Attended</li>
        <li><i className="absent" />Missed</li>
        {extra > 0 && (
          <li><i className={nextKind} />{nextKind === "skip" ? "Can skip" : "Must attend"}</li>
        )}
      </ul>
    </>
  );
}

export default function Attendance() {
  const [values, setValues] = useState({ conducted: "48", attended: "40", target: "75" });
  const [shown, setShown] = useState(null);
  const [error, setError] = useState("");

  // Ask the backend shortly after the person stops typing.
  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      const numbers = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, v === "" ? null : Number(v)])
      );
      try {
        const result = await checkAttendance(numbers);
        if (current) { setShown({ ...numbers, result }); setError(""); }
      } catch (e) {
        if (current) setError(e.message);
      }
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [values]);

  return (
    <section className="attendance" aria-label="Attendance calculator">
      <form onSubmit={(e) => e.preventDefault()}>
        {FIELDS.map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type="number" inputMode="numeric" min="0" value={values[key]}
              onChange={(e) => setValues({ ...values, [key]: e.target.value })}
            />
          </label>
        ))}
      </form>
      <div className="result">
        <div aria-live="polite">
          {error ? <p className="error">{error}</p> : shown && (
            <>
              <p className="answer">{answer(shown.result)}</p>
              <p>You're at {shown.result.percentage}% right now.</p>
            </>
          )}
        </div>
        {!error && shown && <Register {...shown} />}
      </div>
    </section>
  );
}
