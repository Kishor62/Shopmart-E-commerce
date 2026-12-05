import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { api } from "../../api";

// Computer se image upload (POST /admin/upload, field "image") ya link paste karo.
export default function ImageUpload({
  label = "Image",
  value,
  onChange,
  wide = false,
  required = false,
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const upload = async (file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024)
      return setErr("Image 3MB se choti honi chahiye");
    setBusy(true);
    setErr("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const r = await api.post("/admin/upload", fd);
      onChange(r.data.url);
    } catch (e) {
      setErr(e.response?.data?.message || "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="text-sm font-semibold">
      {label}
      <div className="mt-1 flex items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100">
          <ImagePlus size={16} />
          {busy ? "Uploading..." : "Computer se chuno"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        <span className="text-xs font-normal text-slate-400">
          ya link paste karo
        </span>
      </div>
      <input
        required={required}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://..."
        className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal outline-none focus:border-indigo-600"
      />
      {err && <p className="mt-1 text-xs font-normal text-red-600">{err}</p>}
      {value && (
        <img
          src={value}
          alt="Preview"
          className={`mt-2 rounded-lg border object-cover ${wide ? "h-28 w-full" : "h-24 w-24"}`}
          onError={(e) => (e.currentTarget.style.opacity = 0.3)}
        />
      )}
    </div>
  );
}
