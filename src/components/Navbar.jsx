import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { removeUser } from "../redux/userSlice";
import { api } from "../lib/api";

export default function Navbar() {
  const user = useSelector((store) => store.user);
  const waiting = useSelector((store) => store.request.length);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const logOut = async () => {
    try {
      await api.post("/logout", {});
    } finally {
      dispatch(removeUser());
      navigate("/login");
    }
  };

  return (
    <header className="bar">
      <Link to="/" className="brand"><span aria-hidden="true">{"{"}</span>DevTinder<span aria-hidden="true">{"}"}</span></Link>
      {user && (
        <nav>
          <NavLink to="/" end>Feed</NavLink>
          <NavLink to="/requests">Requests{waiting > 0 && <b key={waiting}>{waiting}</b>}</NavLink>
          <NavLink to="/friends">Friends</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <button onClick={logOut}>Log out</button>
        </nav>
      )}
    </header>
  );
}
