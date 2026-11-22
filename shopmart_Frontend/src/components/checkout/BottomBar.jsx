// Neeche ki sticky patti: total + "VIEW PRICE DETAILS" + action button.
// z-[60]: BottomNav ke upar dikhti hai. Desktop par hidden (wahan button price box ke andar hai).
export default function BottomBar({ amount, buttonText, onClick, disabled, onViewDetails, note }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-slate-200 bg-white px-4 pb-3 pt-2 lg:hidden">
      {note && <p className="pb-1 text-center text-xs text-red-600">{note}</p>}
      <div className="flex items-center gap-4">
        <div className="w-2/5">
          <p className="text-2xl font-bold text-slate-900">{amount}</p>
          {onViewDetails && (
            <button onClick={onViewDetails} className="text-sm font-bold uppercase tracking-wide text-blue-600">
              View price details
            </button>
          )}
        </div>
        <button
          onClick={onClick}
          disabled={disabled}
          className="h-12 flex-1 rounded-xl bg-blue-600 text-base font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
