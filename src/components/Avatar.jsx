import { useState } from "react";

// The person's photo, or a drawn initial when there is none or it fails to load.
export default function Avatar({ user, className = "" }) {
  const [broken, setBroken] = useState(null);
  const name = `${user.firstName || ""} ${user.lastName || ""}`.trim();
  if (user.photourl && broken !== user.photourl) {
    return <img className={"avatar " + className} src={user.photourl} alt={name} onError={() => setBroken(user.photourl)} />;
  }
  return (
    <div className={"avatar drawn " + className} style={{ "--hue": user.hue ?? 215 }} aria-hidden="true">
      {(user.firstName || "?")[0].toUpperCase()}
    </div>
  );
}
