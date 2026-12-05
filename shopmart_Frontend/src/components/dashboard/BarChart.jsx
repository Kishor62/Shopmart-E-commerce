// Chhota bar chart (koi library nahi chahiye). data = [{ label, value }]
// Mobile par jab bahut saari bars hon, to har bar ke upar/neeche ke chhote labels chhupa diye jaate hain
// (kat kar "₹..." dikhte the). Bar dabane/hover karne par poora label tooltip mein aata hai,
// aur neeche pehla aur aakhri label dikhta hai.
export default function BarChart({ data = [], height = 200, format = (v) => v, color = "bg-indigo-500" }) {
  if (!data.length) {
    return <p className="py-12 text-center text-sm text-slate-400">Abhi data nahi hai</p>;
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  const dense = data.length > 7;
  const hideSmall = dense ? "hidden sm:block" : "";

  return (
    <div>
      <div className="flex gap-1.5 sm:gap-2" style={{ height }}>
        {data.map((d, i) => (
          <div key={`${d.label}${i}`} className="flex h-full min-w-0 flex-1 flex-col items-center gap-1" title={`${d.label}: ${format(d.value)}`}>
            <span className={`max-w-full truncate text-[10px] font-semibold text-slate-500 ${hideSmall}`}>{format(d.value)}</span>
            <div className="flex w-full flex-1 items-end">
              <div className={`w-full rounded-t-md ${color}`} style={{ height: `${(d.value / max) * 100}%`, minHeight: 3 }} />
            </div>
            <span className={`max-w-full truncate text-[10px] text-slate-400 ${hideSmall}`}>{d.label}</span>
          </div>
        ))}
      </div>
      {dense && (
        <p className="mt-2 flex justify-between text-[11px] text-slate-400 sm:hidden">
          <span>{data[0].label}</span>
          <span>{data[data.length - 1].label}</span>
        </p>
      )}
    </div>
  );
}
