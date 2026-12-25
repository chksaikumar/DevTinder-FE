import Avatar from "./Avatar.jsx";

export default function UserCard({ user }) {
  if (!user) return null;
  return (
    <div className="person">
      <Avatar user={user} className="person-photo" />
      <div className="person-text">
        <h2>
          {user.firstName} {user.lastName} {user.age && <span>{user.age}</span>}
        </h2>
        <p>{user.bio}</p>
        <ul>
          {(user.skills || []).filter(Boolean).map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
