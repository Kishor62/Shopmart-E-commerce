import { ArrowLeft } from "lucide-react";

// Upar ki patti: back arrow + title + "STEP 1/3"
export default function CheckoutHeader({ title, step, onBack }) {
  return (
    <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3.5">
      <button
        onClick={onBack}
        aria-label="Go back"
        className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100"
      >
        <ArrowLeft size={22} />
      </button>
      <h1 className="flex-1 text-[15px] font-semibold uppercase tracking-wide text-slate-800">
        {title}
      </h1>
      <span className="rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-600">
        STEP {step}/3
      </span>
    </header>
  );
}
