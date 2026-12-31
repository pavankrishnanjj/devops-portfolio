"""Flask API for the portfolio website."""

import os
import sqlite3
from contextlib import closing

from flask import Flask, jsonify, request

from attendance import calculate
from projects import PROJECTS

DATABASE_PATH = os.environ.get("DATABASE_PATH", "messages.db")
APP_VERSION = os.environ.get("APP_VERSION", "dev")

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024  # reject very large requests


def connect():
    db = sqlite3.connect(DATABASE_PATH)
    db.execute(
        """CREATE TABLE IF NOT EXISTS messages (
               id INTEGER PRIMARY KEY,
               name TEXT NOT NULL,
               email TEXT NOT NULL,
               message TEXT NOT NULL,
               created_at TEXT DEFAULT CURRENT_TIMESTAMP
           )"""
    )
    return db


def read_json():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


@app.get("/api/health")
def health():
    return jsonify(status="ok")


@app.get("/api/version")
def version():
    return jsonify(version=APP_VERSION)


@app.get("/api/projects")
def projects():
    tech = request.args.get("tech")
    found = [p for p in PROJECTS if tech is None or tech in p["tech"]]
    all_tech = sorted({t for p in PROJECTS for t in p["tech"]})
    return jsonify(projects=found, tech=all_tech)


@app.post("/api/attendance")
def attendance():
    data = read_json()
    values = [data.get(key) for key in ("attended", "conducted", "target")]
    if not all(type(v) is int for v in values):
        return jsonify(error="Enter whole numbers in all three boxes."), 400

    attended, conducted, target = values
    if not 1 <= conducted <= 1000:
        return jsonify(error="Classes held must be between 1 and 1000."), 400
    if not 0 <= attended <= conducted:
        return jsonify(error="Classes attended can't be more than classes held."), 400
    if not 1 <= target <= 100:
        return jsonify(error="Target must be between 1 and 100."), 400

    return jsonify(calculate(attended, conducted, target))


@app.post("/api/messages")
def save_message():
    data = read_json()
    limits = {"name": 80, "email": 120, "message": 1000}
    clean = {key: str(data.get(key) or "").strip() for key in limits}

    for key, limit in limits.items():
        if not clean[key]:
            return jsonify(error=f"Fill in your {key}."), 400
        if len(clean[key]) > limit:
            return jsonify(error=f"Keep your {key} under {limit} characters."), 400
    if "@" not in clean["email"]:
        return jsonify(error="Enter a full email address, like name@example.com."), 400

    with closing(connect()) as db, db:
        db.execute(
            "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
            (clean["name"], clean["email"], clean["message"]),
        )
    app.logger.warning("New contact message saved")
    return jsonify(status="saved"), 201


if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5000)), debug=True)
