import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import { api } from "./lib/api";
import { addRequests } from "./redux/RequestSlice";
import { addUser } from "./redux/userSlice";

export default function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    (async () => {
      try {
        dispatch(addUser((await api.get("/profile/view")).data));
      } catch {
        if (pathname !== "/register") navigate("/login");
        return;
      }
      // Only fills the count in the menu, so a failure here can stay quiet.
      api.get("/user/requests/received").then((res) => dispatch(addRequests(res.data.connectionRequests || [])), () => {});
    })();
    // Runs once per visit; signing in fills the store itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Navbar />
      <main key={pathname}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
