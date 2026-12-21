from concurrent.futures import ThreadPoolExecutor

import pytest
from app.api.v1.endpoints import rehearsal
from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)
url = "/api/v1/rehearsal/"
a, b = "Customer A", "Customer B"
vendor = "Studio"


@pytest.fixture
def keys(tmp_path, monkeypatch):
    monkeypatch.setattr(rehearsal, "DB", tmp_path / "test.db")
    return client.post(url + "start").json()


def post(keys, role, command="", version=0):
    return client.post(
        url + "view",
        headers={"Authorization": "Bearer " + keys[role]},
        json={"command": command, "version": version},
    )


def act(keys, role, command="", status=200):
    version = post(keys, role).json()["version"]
    response = post(keys, role, command, version)
    assert response.status_code == status, response.text
    return response.json()


def prepare(keys):
    act(keys, vendor, "Submit Studio for review")
    act(keys, vendor, "Set Studio to Approved", 403)
    act(keys, "Reviewer", "Set Studio to Rejected")
    act(keys, vendor, "Submit Studio for review")
    act(keys, "Reviewer", "Set Studio to Approved")
    for owner in (a, b):
        act(keys, owner, owner + " · Start planning")
        act(keys, owner, owner + " · Request Studio")
        act(keys, vendor, owner + " · Quote ₹12000")


def test_access_and_revision(keys):
    prepare(keys)
    assert not any(a in line for line in act(keys, b)["lines"])
    act(keys, b, a + " · Cancel event", 403)
    act(keys, a, a + " · Invite organizer")
    act(keys, "Organizer", a + " · Request revision from Studio")
    act(keys, a, a + " · Revoke organizer")
    assert act(keys, "Organizer")["actions"] == []
    act(keys, vendor, a + " · Quote ₹15000")
    act(keys, a, a + " · Hold Studio v1 slot 1", 403)
    act(keys, "Reviewer", "Set Studio to Suspended")
    act(keys, a, a + " · Hold Studio v2 slot 1", 403)
    assert post({"Reviewer": "invalid"}, "Reviewer").status_code == 401


def test_race_and_recovery(keys):
    prepare(keys)
    version = act(keys, a)["version"]

    def reserve(owner):
        return post(
            keys, owner, owner + " · Hold Studio v1 slot 1", version
        ).status_code

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(reserve, [a, b]))
    assert sorted(results) == [200, 409]
    winner, other = (a, b) if results[0] == 200 else (b, a)
    assert reserve(winner) == 409
    act(keys, other, other + " · Hold Studio v1 slot 1", 409)
    act(keys, other, other + " · Hold Studio v1 slot 2")
    act(keys, winner, winner + " · Reserve without payment")
    act(keys, winner, winner + " · Move to other slot", 409)
    assert "Studio · Reserved · slot 1" in act(keys, winner)["lines"]
    act(keys, other, other + " · Release booking")
    act(keys, winner, winner + " · Move to other slot")
    act(keys, vendor, winner + " · Start service")
    act(keys, winner, winner + " · Cancel event", 403)
    act(keys, vendor, winner + " · Complete service")
    act(keys, winner, winner + " · Archive event")


def test_expiry(keys, monkeypatch):
    prepare(keys)
    act(keys, a, a + " · Hold Studio v1 slot 1")
    later = rehearsal.time.time() + 901
    monkeypatch.setattr(rehearsal.time, "time", lambda: later)
    act(keys, a, a + " · Reserve without payment", 403)
    act(keys, b, b + " · Hold Studio v1 slot 1")
    act(keys, b, b + " · Cancel event")
    act(keys, a, a + " · Hold Studio v1 slot 1")


def test_account_inventory_recovery(keys):
    day = "2031-04-05"
    customer, other, supplier = "Customer/a", "Customer/b", "Vendor/Studio"
    accounts = {
        role: rehearsal.provision(role, {day: 9800} if role == supplier else {})
        for role in (customer, other, supplier, "Reviewer")
    }
    accounts = {
        role: rehearsal.login("Bearer " + key)["token"]
        for role, key in accounts.items()
    }
    act(accounts, supplier, "Submit Vendor/Studio for review")
    act(accounts, customer, "Set Vendor/Studio to Approved", 403)
    act(accounts, "Reviewer", "Set Vendor/Studio to Approved")

    def link(role):
        return client.post(
            url + "view",
            headers={"Authorization": "Bearer " + accounts[role]},
            json={
                "version": 0,
                "command": "",
                "ceremony": {
                    "event": "sample",
                    "id": "one",
                    "name": "Music",
                    "date": day,
                },
            },
        ).json()

    first = link(customer)
    assert first == link(customer)
    assert not act(accounts, other)["actions"]
    command = first["actions"][0]
    act(accounts, other, command, 403)
    act(accounts, customer, command)
    request = next(
        a for a in act(accounts, customer)["actions"] if "Request Vendor" in a
    )
    act(accounts, customer, request)
    quote = act(accounts, supplier)["actions"][0]
    assert quote.endswith("9800")
    act(accounts, supplier, quote)
    hold = next(a for a in act(accounts, customer)["actions"] if "Hold " in a)
    act(accounts, customer, hold)
    old = accounts.copy()
    accounts[customer] = rehearsal.login("Bearer " + rehearsal.provision(customer, {}))[
        "token"
    ]
    assert post(old, customer).status_code == 401
    with TestClient(app) as second:
        recovered = second.post(
            url + "view",
            headers={"Authorization": "Bearer " + accounts[customer]},
            json={"version": 0, "command": ""},
        ).json()
        assert any("Reserve without payment" in a for a in recovered["actions"])


def test_scoped_sessions(keys, monkeypatch):
    key = rehearsal.provision("Customer/synthetic", {})

    def session():
        return client.post(
            url + "session", headers={"Authorization": "Bearer " + key}
        ).json()["token"]

    one, two = session(), session()
    assert post({a: key}, a).status_code == 401
    assert client.post(
        url + "logout", headers={"Authorization": "Bearer " + one}
    ).is_success
    assert post({a: one}, a).status_code == 401
    assert post({a: two}, a).status_code == 200
    later = rehearsal.time.time() + 3601
    monkeypatch.setattr(rehearsal.time, "time", lambda: later)
    assert post({a: two}, a).status_code == 401


def test_vendor_to_customers_race_and_replay(keys):
    alice, bob, studio, reviewer = (
        "Customer/alice",
        "Customer/bob",
        "Vendor/music",
        "Reviewer",
    )
    accounts = {
        role: rehearsal.login("Bearer " + rehearsal.provision(role, {}))["token"]
        for role in (alice, bob, studio, reviewer)
    }

    def send(role, **body):
        return client.post(
            url + "view",
            headers={"Authorization": "Bearer " + accounts[role]},
            json={"command": "", "version": act(accounts, role)["version"], **body},
        )

    def choose(role, text):
        return next(x for x in act(accounts, role)["actions"] if text in x)

    day = "2099-03-08"
    listing = {"service": "Music", "locality": "Uppal", "day": day, "rupees": 8200}
    assert send(alice, listing=listing).status_code == 403
    assert send(studio, listing=listing).is_success
    assert client.get(url + "catalog").json() == []
    assert not act(accounts, alice)["lines"]
    act(accounts, studio, choose(studio, "Submit"))
    act(accounts, reviewer, choose(reviewer, "Approved"))
    assert client.get(url + "catalog").json() == [{**listing, "vendor": studio}]
    for customer in (alice, bob):
        ceremony = {
            "event": "plan",
            "id": "fn",
            "parent": "Private plan",
            "name": "Dinner",
            "location": "Kukatpally",
            "date": day,
            "guests": 50,
            "budget": 30000,
        }
        assert send(customer, ceremony=ceremony).is_success
        act(accounts, customer, choose(customer, "Start planning"))
        assert not any(
            "Request Vendor" in x for x in act(accounts, customer)["actions"]
        )
        assert send(
            customer, ceremony={**ceremony, "location": "Uppal, Hyderabad"}
        ).is_success
        act(accounts, customer, choose(customer, "Request Vendor"))
        assert "Private plan" not in str(act(accounts, studio))
        act(accounts, studio, choose(studio, "Quote"))
    version = act(accounts, alice)["version"]
    holds = {c: choose(c, "Hold ") for c in (alice, bob)}

    def race(c):
        return post(accounts, c, holds[c], version).status_code

    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(race, (alice, bob)))
    assert sorted(results) == [200, 409]
    winner, loser = (alice, bob) if results[0] == 200 else (bob, alice)
    assert client.get(url + "catalog").json() == []
    assert race(winner) == 200
    act(accounts, loser, holds[loser], 409)
    reserve = choose(winner, "Reserve without payment")
    version = act(accounts, winner)["version"]
    assert post(accounts, winner, reserve, version).is_success
    assert post(accounts, winner, reserve, version).is_success
    assert (
        sum("Reserve without payment" in x for x in act(accounts, winner)["lines"]) == 1
    )
    act(accounts, studio, choose(studio, "Start service"))
    act(accounts, studio, choose(studio, "Complete service"))
    act(accounts, winner, choose(winner, "Archive event"))


def test_recovery_replaces_sessions_and_preserves_private_planner(keys):
    customer = "Customer/recovery"
    key = rehearsal.provision(customer, {})

    def auth(value):
        return {"Authorization": "Bearer " + value}

    def exchange(action, value):
        return client.post(url + action, headers=auth(value))

    session = exchange("session", key).json()["token"]
    first = exchange("backup", key).json()["secret"]
    code = exchange("backup", key).json()["secret"]
    assert exchange("recover", first).status_code == 401
    assert exchange("backup", session).status_code == 401

    def save(token, c, version):
        return client.post(
            url + "view",
            headers=auth(token),
            json={"version": version, "command": "", "ceremony": c},
        )

    ceremony = {
        "event": "plan",
        "id": "ceremony",
        "name": "Dinner",
        "date": "2099-05-01",
        "planner": {
            "notes": "Private note",
            "tasks": [{"title": "Music"}],
            "timeline": [{"title": "Dinner", "time": "20:00"}],
            "documents": ["menu"],
            "assignments": {"band": 200},
        },
    }
    original = save(session, ceremony, 0).json()
    with ThreadPoolExecutor(2) as pool:
        attempts = list(pool.map(lambda _: exchange("recover", code), range(2)))
    assert sorted(r.status_code for r in attempts) == [200, 401]
    new = next(r.json()["secret"] for r in attempts if r.is_success)
    assert exchange("session", key).status_code == 401
    assert post({a: session}, a).status_code == 401
    token = exchange("session", new).json()["token"]
    restored = post({a: token}, a).json()
    assert original == restored
    plan = restored["plans"][0]
    assert plan["planner"]["notes"] == "Private note"
    plan["planner"]["tasks"][0]["done"] = True
    updated = save(token, plan, restored["version"]).json()
    assert updated["plans"][0]["planner"]["tasks"][0]["done"]
    assert save(token, plan, updated["version"]).status_code == 409
    assert save(token, ceremony, updated["version"]).json() == updated
    other = exchange("session", rehearsal.provision("Customer/other", {})).json()[
        "token"
    ]
    assert post({b: other}, b).json()["plans"] == []
    assert save(other, plan, updated["version"]).status_code == 409
    next_plan = updated["plans"][0]
    invalid = {**next_plan, "planner": {"assignments": {"Music": 500, "music": 1}}}
    assert save(token, invalid, updated["version"]).status_code == 422
    changed = save(
        token, {**next_plan, "date": "2099-06-05"}, updated["version"]
    ).json()
    assert changed["plans"][0]["date"] == "2099-06-05"
    remove = {**changed["plans"][0], "remove": True}
    assert save(token, remove, changed["version"]).json()["plans"] == []
    assert save(token, remove, changed["version"]).json()["plans"] == []
    code = exchange("backup", new).json()["secret"]
    rehearsal.provision(customer, {})
    assert exchange("recover", code).status_code == 401


def test_private_files_and_verification(keys, monkeypatch):
    from app.api.v1.endpoints import account_tools

    delivered = []
    monkeypatch.setattr(
        account_tools, "deliver", lambda email, code: delivered.append(code)
    )

    def headers(role):
        secret = rehearsal.provision(role, {})
        return {
            "Authorization": "Bearer " + rehearsal.login("Bearer " + secret)["token"]
        }

    alice, bob, vendor = [
        headers(role) for role in ("Customer/aa", "Customer/bb", "Vendor/music")
    ]

    def verify(h, code):
        return client.post(url + "verification/confirm", headers=h, json={"code": code})

    def challenge(h):
        return client.post(
            url + "verification", headers=h, json={"email": "alex@example.test"}
        )

    assert challenge(alice).status_code == 200
    assert challenge(alice).status_code == 429
    assert verify(bob, delivered[-1]).status_code == 400
    for _ in range(5):
        assert (
            verify(
                alice, "00000000" if delivered[-1] != "00000000" else "11111111"
            ).status_code
            == 400
        )
    assert verify(alice, delivered[-1]).status_code == 400
    start = rehearsal.time.time()
    monkeypatch.setattr(rehearsal.time, "time", lambda: start + 65)
    assert challenge(alice).is_success
    monkeypatch.setattr(rehearsal.time, "time", lambda: start + 700)
    assert verify(alice, delivered[-1]).status_code == 400
    assert challenge(alice).is_success
    assert verify(alice, delivered[-1]).is_success
    assert verify(alice, delivered[-1]).status_code == 400
    assert challenge(bob).is_success
    assert verify(bob, delivered[-1]).status_code == 409

    def view(**kw):
        return client.post(
            url + "view", headers=alice, json={"version": 0, "command": "", **kw}
        ).json()

    result = view(
        ceremony={"event": "party", "id": "fn", "name": "Dinner", "date": "2099-01-01"}
    )
    assert result["verified"]
    plan = result["plans"][0]
    path = url + "files/" + plan["ref"]

    def send(h, name="notes.txt", content=b"private"):
        return client.post(path, headers={**h, "X-Filename": name}, content=content)

    assert send(bob).status_code == 404
    assert send(vendor).status_code == 404
    assert send(alice, "bad.pdf").status_code == 415
    assert send(alice, "../bad.txt").status_code == 422
    assert send(alice, "large.txt", b"x" * (account_tools.LIMIT + 1)).status_code == 413
    first = send(alice).json()["id"]
    assert first == send(alice).json()["id"]
    assert len(view()["plans"][0]["files"]) == 1
    file = path + "/" + first
    assert client.get(file, headers=bob).status_code == 404
    assert client.delete(file, headers=vendor).status_code == 404
    assert client.get(file, headers=alice).content == b"private"
    assert client.delete(file, headers=alice).status_code == 204
    assert client.get(file, headers=alice).status_code == 404
    send(alice)
    view(ceremony={**plan, "remove": True}, version=result["version"])
    assert client.get(file, headers=alice).status_code == 404


def test_directory_migration(keys):
    response = client.get("/api/v1/directory")
    assert response.is_success
    data = response.json()
    assert len(data["listings"]) == 23
    assert len(data["categories"]) == 33
    assert all(
        v["verificationStatus"] == "approved"
        and not {"phone", "email", "kycDetails", "address"} & v.keys()
        for v in data["listings"]
    )
    assert client.get("/api/v1/directory").json() == data
