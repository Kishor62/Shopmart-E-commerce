import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

// Toast notifications + confirmation dialog. DashboardLayout isse wrap karta hai,
// isliye dashboard ke har page mein useToast() / useConfirm() chalte hain.
const Ctx = createContext(null);

const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const TONE = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-rose-200 bg-rose-50 text-rose-800",
  info: "border-sky-200 bg-sky-50 text-sky-800",
};

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const counter = useRef(0);

  const toast = useCallback((message, type = "success") => {
    const key = ++counter.current;
    setToasts((t) => [...t, { key, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3800);
  }, []);

  // const ok = await confirm({ title, message, confirmText, danger })
  const confirm = useCallback((opts = {}) => new Promise((resolve) => setDialog({ ...opts, resolve })), []);

  const close = (answer) => {
    dialog?.resolve(answer);
    setDialog(null);
  };

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

  return (
    <Ctx.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[min(92vw,22rem)] flex-col gap-2">
        {toasts.map((t) => {
          const Icon = ICON[t.type] || Info;
          return (
            <div key={t.key} role="status" className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold shadow-lg ${TONE[t.type] || TONE.info}`}>
              <Icon size={18} className="mt-0.5 shrink-0" />
              <span className="flex-1">{t.message}</span>
              <button onClick={() => setToasts((x) => x.filter((y) => y.key !== t.key))} aria-label="Close">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {dialog && (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/50 p-4" onClick={() => close(false)}>
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-black text-slate-900">{dialog.title || "Pakka?"}</h3>
            {dialog.message && <p className="mt-1 text-sm text-slate-600">{dialog.message}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => close(false)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
                {dialog.cancelText || "Cancel"}
              </button>
              <button
                autoFocus
                onClick={() => close(true)}
                className={`rounded-lg px-5 py-2 text-sm font-bold text-white ${dialog.danger ? "bg-rose-600 hover:bg-rose-700" : "bg-indigo-600 hover:bg-indigo-700"}`}
              >
                {dialog.confirmText || (dialog.danger ? "Delete" : "Haan")}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

// Provider ke bahar bhi crash na ho
const fallback = {
  toast: (m) => console.log(m),
  confirm: async (o) => window.confirm(o?.message || o?.title || "Pakka?"),
};
export const useToast = () => (useContext(Ctx) ?? fallback).toast;
export const useConfirm = () => (useContext(Ctx) ?? fallback).confirm;
