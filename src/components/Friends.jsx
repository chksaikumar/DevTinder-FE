import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../redux/FriendsSlice";
import { api, messageOf } from "../lib/api";
import Avatar from "./Avatar.jsx";

export default function Friends() {
  const dispatch = useDispatch();
  const signedIn = useSelector((store) => Boolean(store.user));
  const friends = useSelector((store) => store.friends);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!signedIn) return;
    api
      .get("/user/connections")
      .then((res) => dispatch(addConnections(res.data.data || [])))
      .catch((err) => setError(messageOf(err, "Friends didn't load. Refresh to try again.")));
  }, [signedIn, dispatch]);

  return (
    <section className="page">
      <h1>Friends</h1>
      {error && <p className="problem" role="alert">{error}</p>}
      {!friends.length && !error && <p className="note">No friends yet. Accept a request to add one.</p>}
      <ul className="rows">
        {friends.map((user, i) => (
          <li key={user._id} style={{ "--i": i }}>
            <Avatar user={user} />
            <div>
              <h2>{user.firstName} {user.lastName}</h2>
              <p>{user.bio}</p>
              <small>{user.skills?.join(", ")}</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
