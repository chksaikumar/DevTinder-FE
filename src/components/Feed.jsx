import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addFeed, removeFromFeed } from "../redux/Feedslice";
import { api, isDemo, messageOf, resetDemo } from "../lib/api";
import UserCard from "./UserCard";

const FAR_ENOUGH = 110;
const FLIGHT = 380;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export default function Feed() {
  const dispatch = useDispatch();
  const signedIn = useSelector((store) => Boolean(store.user));
  const people = useSelector((store) => store.feed);
  const [drag, setDrag] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const [error, setError] = useState("");
  const start = useRef(0);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/feed");
      dispatch(addFeed(Array.isArray(data) ? data : data.data || []));
      setError("");
    } catch (err) {
      setError(messageOf(err, "The feed didn't load. Check your connection and try again."));
    }
  }, [dispatch]);

  useEffect(() => {
    if (signedIn) load();
  }, [signedIn, load]);

  const top = people?.[0];

  const decide = async (choice) => {
    if (!top || leaving) return;
    setDrag(null);
    setLeaving(choice);
    setError("");
    try {
      await Promise.all([api.post(`/request/send/${choice}/${top._id}`), wait(FLIGHT)]);
      dispatch(removeFromFeed(top._id));
    } catch (err) {
      setError(messageOf(err, "That choice wasn't saved. Try again."));
    }
    setLeaving(null);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") decide("interested");
      if (e.key === "ArrowLeft") decide("ignored");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const grab = (e) => {
    if (leaving) return;
    start.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(0);
  };
  const drop = () => {
    if (Math.abs(drag) > FAR_ENOUGH) decide(drag > 0 ? "interested" : "ignored");
    else setDrag(null);
  };

  if (!signedIn || (!people && !error)) return <p className="note">Loading developers.</p>;

  const pull = Math.max(-1, Math.min(1, (drag || 0) / FAR_ENOUGH));
  return (
    <section className="feed" style={{ "--pull": pull }} data-leaving={leaving || undefined}>
      <h1 className="sr-only">Developers near your stack</h1>
      {top ? (
        <>
          <div className="deck">
            <span className="brace left" aria-hidden="true">{"{"}</span>
            {people.slice(0, 3).map((person, i) => (
              <article
                key={person._id}
                className={"deck-card" + (i === 0 && drag !== null ? " held" : "")}
                style={{ "--i": i, "--x": i === 0 ? (drag || 0) + "px" : "0px" }}
                aria-hidden={i > 0}
                {...(i === 0 && { onPointerDown: grab, onPointerMove: (e) => drag !== null && setDrag(e.clientX - start.current), onPointerUp: drop, onPointerCancel: () => setDrag(null) })}
              >
                <UserCard user={person} />
                <b className="stamp yes" aria-hidden="true">Interested</b>
                <b className="stamp no" aria-hidden="true">Ignore</b>
              </article>
            ))}
            <span className="brace right" aria-hidden="true">{"}"}</span>
          </div>
          <div className="choices">
            <button className="no" onClick={() => decide("ignored")}>Ignore</button>
            <button className="yes" onClick={() => decide("interested")}>Interested</button>
          </div>
          <p className="note">Drag the card, press a button or use the left and right arrow keys.</p>
        </>
      ) : (
        !error && (
          <div className="empty">
            <h2>You've seen everyone</h2>
            <p>{isDemo ? "That's all the sample profiles." : "Check back later for new developers."}</p>
            {isDemo && (
              <button className="yes" onClick={() => { resetDemo(); load(); }}>Start again</button>
            )}
          </div>
        )
      )}
      {error && <p className="problem" role="alert">{error}</p>}
    </section>
  );
}
