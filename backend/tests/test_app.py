import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent))

import app as api
from attendance import calculate


@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setattr(api, "DATABASE_PATH", str(tmp_path / "test.db"))
    return api.app.test_client()


def test_health(client):
    assert client.get("/api/health").json == {"status": "ok"}


def test_projects_can_be_filtered(client):
    data = client.get("/api/projects?tech=Docker").json
    assert [p["name"] for p in data["projects"]] == ["This website"]


def test_answers_match_checking_one_class_at_a_time():
    for target in (50, 75, 80, 99):
        for conducted in range(1, 41):
            for attended in range(conducted + 1):
                result = calculate(attended, conducted, target)
                skip = 0
                while attended * 100 >= target * (conducted + skip + 1):
                    skip += 1
                need = 0
                while (attended + need) * 100 < target * (conducted + need):
                    need += 1
                assert (result["can_skip"], result["must_attend"]) == (skip, need)


def test_hundred_percent_cannot_be_recovered():
    assert calculate(9, 10, 100)["must_attend"] is None


@pytest.mark.parametrize(
    "body",
    [
        None,
        [],
        {"attended": 5, "conducted": 0, "target": 75},
        {"attended": 9, "conducted": 5, "target": 75},
        {"attended": "5", "conducted": 9, "target": 75},
        {"attended": 5, "conducted": 9, "target": 0},
    ],
)
def test_bad_attendance_input(client, body):
    assert client.post("/api/attendance", json=body).status_code == 400


def test_message_is_saved(client):
    body = {"name": "Asha", "email": "asha@example.com", "message": "Hello"}
    assert client.post("/api/messages", json=body).status_code == 201
    with api.connect() as db:
        assert db.execute("SELECT name FROM messages").fetchall() == [("Asha",)]


def test_empty_message_is_rejected(client):
    body = {"name": "Asha", "email": "asha@example.com", "message": " "}
    assert client.post("/api/messages", json=body).status_code == 400
