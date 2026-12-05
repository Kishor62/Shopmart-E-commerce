// Profile picture, na ho to naam ka pehla akshar
export default function Avatar({ user, size = 40, className = "" }) {
  const letter = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (user?.avatar) {
    return <img src={user.avatar} alt={user.name || "Profile"} style={style} className={`shrink-0 rounded-full object-cover ${className}`} />;
  }
  return (
    <div style={style} className={`grid shrink-0 place-items-center rounded-full bg-indigo-100 font-black text-indigo-700 ${className}`}>
      {letter}
    </div>
  );
}
