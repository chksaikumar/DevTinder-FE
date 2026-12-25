import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { addUser } from "../redux/userSlice";
import { api, isDemo, messageOf } from "../lib/api";

// Handles both signing in and creating an account. The demo asks for neither an email nor a password.
export default function Login({ register = false }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", emailId: "", password: "" });
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enter = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { emailId, password } = form;
      const { data } = register ? await api.post("/signup", form) : await api.post("/login", { emailId, password });
      dispatch(addUser(data.data || data));
      navigate("/");
    } catch (err) {
      setError(messageOf(err, register ? "Your account wasn't created. Try again." : "Login failed. Check your email and password."));
    }
  };

  return (
    <section className="door">
      <div className="door-mark" aria-hidden="true">
        <span>{"{"}</span><i></i><i></i><i></i><span>{"}"}</span>
      </div>
      <form onSubmit={enter}>
        <h1>Find someone to build with</h1>
        {isDemo ? (
          <p>DevTinder shows you one developer at a time. This demo uses sample profiles and stays in your browser, so there's nothing to sign up for.</p>
        ) : (
          <>
            {register && (
              <>
                <label>First name<input name="firstName" required autoComplete="given-name" value={form.firstName} onChange={set} /></label>
                <label>Last name<input name="lastName" autoComplete="family-name" value={form.lastName} onChange={set} /></label>
              </>
            )}
            <label>Email<input name="emailId" type="email" required autoComplete="email" value={form.emailId} onChange={set} /></label>
            <label>Password<input name="password" type="password" required autoComplete={register ? "new-password" : "current-password"} value={form.password} onChange={set} /></label>
          </>
        )}
        {error && <p className="problem" role="alert">{error}</p>}
        <button className="yes">{isDemo ? "Open the demo" : register ? "Create account" : "Log in"}</button>
        {!isDemo && (
          <p>{register ? <>Already registered? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}</p>
        )}
      </form>
    </section>
  );
}
