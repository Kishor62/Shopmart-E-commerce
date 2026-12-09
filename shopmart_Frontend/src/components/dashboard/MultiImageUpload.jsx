import { useState } from "react";
import { ImagePlus, Link2, Star, X } from "lucide-react";
import { api } from "../../api";

const MAX = 8;

// Ek se zyada product images: computer se (ek saath kai) ya link paste karke.
// Pehli image main (thumbnail) hoti hai. Kisi par "Main" dabao to wo pehli ban jaati hai.
export default function MultiImageUpload({ label = "Product images", value = [], onChange, required = false }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [link, setLink] = useState("");

  const upload = async (files) => {
    const list = Array.from(files || []).slice(0, MAX - value.length);
    if (!list.length) return;
    setBusy(true);
    setErr("");
    const added = [];
    for (const file of list) {
      if (file.size > 3 * 1024 * 1024) {
        setErr(`"${file.name}" 3MB se badi hai, chhod di`);
        continue;
      }
      try {
        const fd = new FormData();
        fd.append("image", file);
        const r = await api.post("/admin/upload", fd);
        added.push(r.data.url);
      } catch (e) {
        setErr(e.response?.data?.message || "Upload failed");
      }
    }
    if (added.length) onChange([...value, ...added]);
    setBusy(false);
  };

  const addLink = () => {
    const u = link.trim();
    if (!/^https?:\/\//i.test(u)) return setErr("Link https:// se shuru hona chahiye");
    if (value.includes(u)) return setErr("Ye image pehle se jodi hui hai");
    setErr("");
    onChange([...value, u]);
    setLink("");
  };

  const remove = (i) => onChange(value.filter((_, x) => x !== i));
  const makeMain = (i) => onChange([value[i], ...value.filter((_, x) => x !== i)]);

  return (
    <div className="text-sm font-semibold">
      <div className="flex items-center justify-between">
        <span>
          {label} {required && "*"} <span className="font-normal text-slate-400">({value.length}/{MAX})</span>
        </span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((src, i) => (
          <div key={src + i} className={`relative aspect-square overflow-hidden rounded-xl border bg-slate-50 ${i === 0 ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200"}`}>
            <img src={src} alt={`Image ${i + 1}`} className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.opacity = 0.3)} />
            <button type="button" onClick={() => remove(i)} aria-label="Image hatao" className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white hover:bg-black">
              <X size={14} />
            </button>
            {i === 0 ? (
              <span className="absolute inset-x-0 bottom-0 bg-indigo-600 py-0.5 text-center text-[11px] font-bold text-white">Main image</span>
            ) : (
              <button type="button" onClick={() => makeMain(i)} className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-0.5 text-[11px] font-bold text-white hover:bg-black/75">
                <Star size={11} /> Main banao
              </button>
            )}
          </div>
        ))}

        {value.length < MAX && (
          <label className={`grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-center text-xs font-bold text-slate-500 hover:border-indigo-500 hover:text-indigo-600 ${busy ? "pointer-events-none opacity-60" : ""}`}>
            <span>
              <ImagePlus size={22} className="mx-auto mb-1" />
              {busy ? "Upload ho raha hai..." : "Image jodo"}
            </span>
            <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>

      {value.length < MAX && (
        <div className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <Link2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addLink())}
              placeholder="ya image ka link paste karo (https://...)"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm font-normal outline-none focus:border-indigo-600"
            />
          </div>
          <button type="button" onClick={addLink} className="rounded-lg bg-indigo-50 px-4 text-sm font-bold text-indigo-700 hover:bg-indigo-100">Jodo</button>
        </div>
      )}

      {required && value.length === 0 && <input tabIndex={-1} required value="" onChange={() => {}} className="pointer-events-none h-0 w-0 opacity-0" aria-hidden />}
      {err && <p className="mt-1 text-xs font-normal text-red-600">{err}</p>}
      <p className="mt-1 text-xs font-normal text-slate-400">Pehli image product card par dikhti hai. Har image 3MB tak.</p>
    </div>
  );
}
