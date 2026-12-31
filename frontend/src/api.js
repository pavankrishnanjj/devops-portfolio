// All calls to the backend go through this file.
const API_URL = import.meta.env.VITE_API_URL || "/api";

async function call(path, body) {
  let response;
  try {
    response = await fetch(API_URL + path, body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }
  if (response.status === 429) {
    throw new Error("Too many messages at once. Wait a minute and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error || "The server isn't responding. Try again in a minute.");
  }
  return data;
}

export const getProjects = (tech) =>
  call("/projects" + (tech ? "?tech=" + encodeURIComponent(tech) : ""));
export const getVersion = () => call("/version");
export const checkAttendance = (values) => call("/attendance", values);
export const sendMessage = (values) => call("/messages", values);
