"""Local study persistence with per-mutation SQLite transactions."""
from contextlib import contextmanager
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import sqlite3
from uuid import uuid4

from evidence import ROOT


@contextmanager
def connection():
    path = Path(os.environ.get("HYDROWEAVE_DB", ROOT / "workspace.sqlite3"))
    db = sqlite3.connect(path, timeout=10)
    db.row_factory = sqlite3.Row
    try:
        with db:
            db.execute("""CREATE TABLE IF NOT EXISTS studies (
                id TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT NOT NULL,
                updated TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0,
                study TEXT NOT NULL
            )""")
            yield db
    finally:
        db.close()


def unpack(row):
    data = dict(row)
    data.update(json.loads(data.pop("study")))
    return data


def list_studies():
    with connection() as db:
        return [unpack(row) for row in db.execute("SELECT * FROM studies ORDER BY updated DESC")]


def entry(db, key):
    row = db.execute("SELECT * FROM studies WHERE id = ?", (key,)).fetchone()
    if row is None:
        raise ValueError("This study is no longer available.")
    return unpack(row)


def timestamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def new_study(title, author="", state=None):
    title, author = title.strip(), author.strip()
    if not title or len(title) > 100 or len(author) > 100:
        raise ValueError("Use a study title and an optional author name of up to 100 characters.")
    key = uuid4().hex
    data = state or {"version": 1, "draft": None, "scenarios": [], "image": None, "upload": None}
    with connection() as db:
        db.execute("INSERT INTO studies (id,title,author,updated,study) VALUES (?,?,?,?,?)",
                   (key, title, author, timestamp(), json.dumps(data)))
        return entry(db, key)


def mutate(key, change):
    with connection() as db:
        db.execute("BEGIN IMMEDIATE")
        study = entry(db, key)
        change(study)
        if not study["title"].strip() or len(study["title"]) > 100:
            raise ValueError("Use a title between 1 and 100 characters.")
        scoped = {k: study[k] for k in ("version", "draft", "scenarios", "image", "upload")}
        db.execute("UPDATE studies SET title=?, updated=?, archived=?, study=? WHERE id=?",
                   (study["title"], timestamp(), study["archived"], json.dumps(scoped), key))
        return entry(db, key)


def save_observation(key, run_id, reading, note):
    if not isinstance(reading, str) or not reading.strip() or len(reading) > 4096:
        raise ValueError("Choose a valid lab reading.")
    if not isinstance(note, str) or len(note) > 1500:
        raise ValueError("Keep the observation within 1,500 characters.")

    def append(study):
        row = next((r for r in study["scenarios"] if r["id"] == run_id), None)
        if row is None:
            raise ValueError("Choose a saved simulation.")
        row.setdefault("observations", []).append({
            "time": timestamp(), "reading": reading, "note": note.strip(),
        })

    return mutate(key, append)


def remove(key):
    with connection() as db:
        cursor = db.execute("DELETE FROM studies WHERE id=?", (key,))
        if cursor.rowcount != 1:
            raise ValueError("This study was already removed.")
