import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useLocationCtx } from "../../context/LocationContext";
import SavedAddressCard from "./SavedAddressCard";

// Checkout.jsx mein lagao:
//
//   const [address, setAddress] = useState(null);
//   <CheckoutAddress onChange={setAddress} />
//   ...
//   <button disabled={!address} ...>Place order</button>
//   order bhejte waqt:  { ...aapka purana payload, addressId: address.id }
//
// Default address apne aap select hota hai. Koi address na ho to onChange(null) jata hai (order block karo).
export default function CheckoutAddress({ onChange }) {
  const { user, addresses, current, selectAddress, openSelector } = useLocationCtx();
  const last = useRef(undefined);

  const chosen = user && addresses?.length ? current : null;
  useEffect(() => {
    const id = chosen?.id ?? null;
    if (last.current === id) return;
    last.current = id;
    onChange?.(chosen);
  }, [chosen, onChange]);

  if (!user) {
    return (
      <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
        Address chunne ke liye <Link to="/login" className="font-bold text-purple-700">login karo</Link>.
      </div>
    );
  }
  if (addresses === null) return <p className="py-4 text-sm text-slate-400">Addresses load ho rahe hain...</p>;

  return (
    <section aria-label="Delivery address" className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-black text-slate-900">Delivery Address</h3>
        {addresses.length > 0 && (
          <button onClick={() => openSelector({ mode: "add" })} className="flex items-center gap-1 text-sm font-bold text-purple-700">
            <Plus size={16} /> Add new
          </button>
        )}
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-purple-300 bg-purple-50 p-5 text-center">
          <p className="text-sm font-semibold text-slate-800">Order karne ke liye pehle delivery address add karo.</p>
          <button onClick={() => openSelector({ mode: "add" })} className="mt-3 rounded-full bg-purple-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-purple-700">
            Add Address
          </button>
        </div>
      ) : (
        <div className="space-y-2" role="radiogroup" aria-label="Saved addresses">
          {addresses.map((a) => (
            <button key={a.id} type="button" role="radio" aria-checked={chosen?.id === a.id} onClick={() => selectAddress(a)} className="block w-full text-left">
              <SavedAddressCard address={a} selected={chosen?.id === a.id} compact />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
