import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../redux/userSlice";
import { api, messageOf } from "../lib/api";
import UserCard from "./UserCard";

const list = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);

function ProfileForm({ user }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    age: user.age || "",
    gender: user.gender || "",
    bio: user.bio || "",
    skills: (user.skills || []).join(", "),
    photourl: user.photourl || "",
  });
  const [state, setState] = useState("idle");
  const [error, setError] = useState("");
  const set = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setState("idle");
  };
  const values = { ...form, skills: list(form.skills) };

  const save = async (e) => {
    e.preventDefault();
    setState("saving");
    setError("");
    try {
      await api.patch("/profile/edit", values);
      dispatch(addUser({ ...user, ...values }));
      setState("saved");
    } catch (err) {
      setError(messageOf(err, "Your profile wasn't saved. Try again."));
      setState("idle");
    }
  };

  return (
    <section className="page profile">
      <form onSubmit={save}>
        <h1>Your profile</h1>
        <label>First name<input name="firstName" required value={form.firstName} onChange={set} /></label>
        <label>Last name<input name="lastName" value={form.lastName} onChange={set} /></label>
        <label>Age<input name="age" type="number" min="18" max="120" value={form.age} onChange={set} /></label>
        <label>
          Gender
          <select name="gender" value={form.gender} onChange={set}>
            <option value="">Rather not say</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </label>
        <label className="wide">Short bio<textarea name="bio" rows="3" value={form.bio} onChange={set} /></label>
        <label className="wide">Skills, separated by commas<input name="skills" value={form.skills} onChange={set} /></label>
        <label className="wide">Photo address<input name="photourl" type="url" placeholder="https://" value={form.photourl} onChange={set} /></label>
        {error && <p className="problem wide" role="alert">{error}</p>}
        <button className="yes wide" disabled={state === "saving"}>
          {state === "saving" ? "Saving" : state === "saved" ? "Profile saved" : "Save profile"}
        </button>
      </form>
      <aside className="deck-card preview" aria-label="How others see you">
        <UserCard user={{ ...user, ...values }} />
      </aside>
    </section>
  );
}

export default function Profile() {
  const user = useSelector((store) => store.user);
  return user ? <ProfileForm user={user} /> : <p className="note">Loading your profile.</p>;
}
