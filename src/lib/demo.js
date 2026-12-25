// A small stand-in for the DevTinder API. It answers the same addresses with sample people,
// so the app can be tried without the backend. Pure functions: a database goes in, a new one comes out.
const person = (id, firstName, age, bio, skills, hue) => ({ _id: id, firstName, lastName: "", age, gender: "", bio, skills, hue, photourl: "" });

export const PEOPLE = [
  person("p1", "Meera", 27, "Writes the test first, then argues about its name.", ["React", "TypeScript", "Playwright"], 190),
  person("p2", "Tomas", 31, "Keeps the build green and the coffee strong.", ["Go", "Kubernetes", "Terraform"], 262),
  person("p3", "Lin", 25, "Turns messy spreadsheets into quiet dashboards.", ["Python", "Pandas", "SQL"], 330),
  person("p4", "Farah", 29, "Looking for someone to build a chess engine with.", ["Rust", "WebAssembly"], 24),
  person("p5", "Diego", 34, "Deletes more code than he adds.", ["Java", "Spring Boot", "Kafka"], 150),
  person("p6", "Anika", 26, "Makes buttons people enjoy pressing.", ["Figma", "CSS", "Svelte"], 288),
  person("p7", "Oskar", 30, "Reads the error message. All of it.", ["Node.js", "PostgreSQL"], 210),
  person("p8", "Zuri", 28, "Teaches small models to answer small questions well.", ["PyTorch", "FastAPI"], 350),
];

export const freshDb = () => ({
  signedIn: false,
  me: person("me", "Guest", 28, "Trying out DevTinder.", ["JavaScript", "React"], 215),
  handled: [],
  requests: [{ _id: "r1", from: "p7" }, { _id: "r2", from: "p8" }],
  friends: ["p6"],
});

const find = (id) => PEOPLE.find((p) => p._id === id);

export function handle(db, method, path, body) {
  const ok = (data, next = db) => ({ status: 200, data, db: next });
  const no = (status, err) => ({ status, data: { err }, db });
  const [, area, action, choice, id] = path.split("/");
  const route = `${method} /${area}${action ? "/" + action : ""}`;

  if (route === "post /login") return ok(db.me, { ...db, signedIn: true });
  if (route === "post /signup") {
    const me = { ...db.me, firstName: body?.firstName || db.me.firstName, lastName: body?.lastName || "" };
    return ok(me, { ...db, me, signedIn: true });
  }
  if (!db.signedIn) return no(401, "Please log in first.");

  switch (route) {
    case "post /logout":
      return ok({}, { ...db, signedIn: false });
    case "get /profile/view":
      return ok(db.me);
    case "patch /profile/edit": {
      const me = { ...db.me, ...body };
      return ok(me, { ...db, me });
    }
    case "get /feed": {
      const seen = [...db.handled, ...db.friends, ...db.requests.map((r) => r.from)];
      return ok(PEOPLE.filter((p) => !seen.includes(p._id)));
    }
    case "get /user/connections":
      return ok({ data: db.friends.map(find) });
    case "get /user/requests":
      return ok({ connectionRequests: db.requests.map((r) => ({ _id: r._id, fromUserId: find(r.from) })) });
    case "post /request/send":
      if (!["interested", "ignored"].includes(choice)) return no(400, "Unknown choice.");
      if (!find(id)) return no(404, "That person isn't here any more.");
      return ok({}, { ...db, handled: [...db.handled, id] });
    case "post /request/review": {
      if (!["accepted", "rejected"].includes(choice)) return no(400, "Unknown choice.");
      const req = db.requests.find((r) => r._id === id);
      if (!req) return no(404, "That request is gone.");
      return ok({}, {
        ...db,
        requests: db.requests.filter((r) => r !== req),
        handled: [...db.handled, req.from],
        friends: choice === "accepted" ? [...db.friends, req.from] : db.friends,
      });
    }
    default:
      return no(404, "Not found.");
  }
}
