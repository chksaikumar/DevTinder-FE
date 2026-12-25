import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addRequests, removeRequestById } from "../redux/RequestSlice";
import { api, messageOf } from "../lib/api";
import Avatar from "./Avatar.jsx";

export default function ConnectionReceived() {
  const dispatch = useDispatch();
  const signedIn = useSelector((store) => Boolean(store.user));
  const requests = useSelector((store) => store.request);
  const [error, setError] = useState("");
  const [closing, setClosing] = useState({});

  useEffect(() => {
    if (!signedIn) return;
    api
      .get("/user/requests/received")
      .then((res) => dispatch(addRequests(res.data.connectionRequests || [])))
      .catch((err) => setError(messageOf(err, "Requests didn't load. Refresh to try again.")));
  }, [signedIn, dispatch]);

  const review = async (id, choice) => {
    if (closing[id]) return;
    setClosing((c) => ({ ...c, [id]: choice }));
    setError("");
    try {
      await Promise.all([api.post(`/request/review/${choice}/${id}`), new Promise((done) => setTimeout(done, 380))]);
      dispatch(removeRequestById(id));
    } catch (err) {
      setError(messageOf(err, "Your answer wasn't saved. Try again."));
    }
    setClosing((c) => ({ ...c, [id]: undefined }));
  };

  return (
    <section className="page">
      <h1>Requests</h1>
      {error && <p className="problem" role="alert">{error}</p>}
      {!requests.length && !error && <p className="note">No one is waiting for an answer.</p>}
      <ul className="rows">
        {requests.map(({ _id, fromUserId: user }, i) => (
          <li key={_id} data-closing={closing[_id]} style={{ "--i": i }}>
            <Avatar user={user} />
            <div>
              <h2>{user.firstName} {user.lastName}</h2>
              <p>{user.bio}</p>
              <small>{user.skills?.join(", ")}</small>
            </div>
            <div className="row-actions">
              <button className="no" onClick={() => review(_id, "rejected")} aria-label={`Ignore ${user.firstName}`}>Ignore</button>
              <button className="yes" onClick={() => review(_id, "accepted")} aria-label={`Accept ${user.firstName}`}>Accept</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
