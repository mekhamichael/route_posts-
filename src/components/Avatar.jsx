export default function Avatar({ user, size = 40 }) {
  const name = user?.name || "?";
  const style = { width: size, height: size };
  if (user?.photo && !user.photo.includes("default")) {
    return <img src={user.photo} alt={name} style={style} className="shrink-0 rounded-full object-cover" />;
  }
  return (
    <div style={{ ...style, fontSize: size * 0.4 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-white">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
