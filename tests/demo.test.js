import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { freshDb, handle } from "../src/lib/demo.js";

const signedIn = () => handle(freshDb(), "post", "/login", {}).db;
const get = (db, path) => handle(db, "get", path);

test("a visitor is signed out until they open the demo", () => {
  assert.equal(get(freshDb(), "/profile/view").status, 401);
  assert.equal(get(signedIn(), "/profile/view").status, 200);
});

test("choosing Interested or Ignore takes that person out of the feed for good", () => {
  for (const choice of ["interested", "ignored"]) {
    const db = signedIn();
    const [first, second] = get(db, "/feed").data;
    const res = handle(db, "post", `/request/send/${choice}/${first._id}`);
    assert.equal(res.status, 200);
    const left = get(res.db, "/feed").data;
    assert.equal(left[0]._id, second._id);
    assert.ok(!left.some((p) => p._id === first._id));
  }
});

test("accepting a request adds a friend, rejecting it does not, and both clear the request", () => {
  for (const [choice, gained] of [["accepted", 1], ["rejected", 0]]) {
    const db = signedIn();
    const req = get(db, "/user/requests/received").data.connectionRequests[0];
    const friends = get(db, "/user/connections").data.data.length;
    const next = handle(db, "post", `/request/review/${choice}/${req._id}`).db;
    assert.equal(get(next, "/user/connections").data.data.length, friends + gained, choice);
    assert.ok(!get(next, "/user/requests/received").data.connectionRequests.some((r) => r._id === req._id));
  }
});

test("someone who sent a request is not also in the feed", () => {
  const db = signedIn();
  const asking = get(db, "/user/requests/received").data.connectionRequests.map((r) => r.fromUserId._id);
  assert.ok(!get(db, "/feed").data.some((p) => asking.includes(p._id)));
});

test("profile edits are kept, and unknown choices or people are refused", () => {
  const db = handle(signedIn(), "patch", "/profile/edit", { firstName: "Asha" }).db;
  assert.equal(get(db, "/profile/view").data.firstName, "Asha");
  assert.equal(handle(db, "post", "/request/send/love/p1").status, 400);
  assert.equal(handle(db, "post", "/request/send/interested/nobody").status, 404);
});

test("no password is written into the code, and every import matches its file name exactly", () => {
  assert.ok(!/useState\("[^"]*[A-Z][^"]*\$\d+"\)/.test(readFileSync("src/components/Login.jsx", "utf8")));
  const files = readdirSync("src/components");
  for (const [, name] of readFileSync("src/main.jsx", "utf8").matchAll(/\.\/components\/([\w.]+)/g)) {
    assert.ok(files.includes(name), name);
  }
});

test("a refresh on any page still opens the app on Vercel", () => {
  assert.ok(existsSync("vercel.json"));
  assert.equal(JSON.parse(readFileSync("vercel.json", "utf8")).rewrites[0].destination, "/index.html");
});
