import { Link } from "react-router-dom";

export default function Error() {
  return (
    <section className="empty lost">
      <h1>This page doesn't exist</h1>
      <p>The address may have changed. The feed is a good place to start.</p>
      <Link className="yes" to="/">Go to the feed</Link>
    </section>
  );
}
