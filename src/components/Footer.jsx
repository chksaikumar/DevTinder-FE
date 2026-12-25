import { isDemo } from "../lib/api";

export default function Footer() {
  return (
    <footer>
      <p>{isDemo && "Demo with made-up profiles. "}Built by <a href="https://devrapper.com">Saikumar Chinthakayala</a>.</p>
      <a href="https://github.com/chksaikumar/DevTinder-FE">View code</a>
    </footer>
  );
}
