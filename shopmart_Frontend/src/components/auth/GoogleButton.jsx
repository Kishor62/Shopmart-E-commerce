import { useEffect, useRef, useState } from "react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SRC = "https://accounts.google.com/gsi/client";

let loader;
function loadGsi() {
  if (window.google?.accounts?.id) return Promise.resolve();
  loader ||= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.async = true;
    s.onload = resolve;
    s.onerror = () => {
      loader = null;
      reject(new Error("Google script load nahi hui"));
    };
    document.head.appendChild(s);
  });
  return loader;
}

// "Continue with Google". Jab user Google account chun leta hai to onCredential(idToken) chalta hai.
// VITE_GOOGLE_CLIENT_ID set na ho to button dikhta hi nahi (baaki login chalta rehta hai).
export default function GoogleButton({ onCredential, text = "continue_with", disabled = false }) {
  const box = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;
    let dead = false;
    loadGsi()
      .then(() => {
        if (dead || !box.current) return;
        window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: (r) => r?.credential && cb.current?.(r.credential) });
        window.google.accounts.id.renderButton(box.current, { theme: "outline", size: "large", text, shape: "pill", width: Math.min(box.current.offsetWidth || 320, 400) });
      })
      .catch(() => !dead && setFailed(true));
    return () => {
      dead = true;
    };
  }, [text]);

  if (!CLIENT_ID) return null;
  return (
    <div className={disabled ? "pointer-events-none opacity-60" : ""}>
      <div className="my-4 flex items-center gap-3 text-xs font-semibold uppercase text-slate-400">
        <span className="h-px flex-1 bg-slate-200" /> ya <span className="h-px flex-1 bg-slate-200" />
      </div>
      <div ref={box} className="flex min-h-[44px] justify-center" />
      {failed && <p className="mt-2 text-center text-xs text-slate-500">Google login abhi load nahi hua. Internet check karo ya email se login karo.</p>}
    </div>
  );
}
