import { MapPin, Plus } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { useLocationCtx } from "../../../context/LocationContext";
import { EmptyState, Loader, PageHeader, btnPrimary } from "../../../components/dashboard/DashboardCard";
import { useConfirm, useToast } from "../../../components/dashboard/Feedback";
import SavedAddressCard from "../../../components/location/SavedAddressCard";
import { formatAddress, shortLocation } from "../../../services/addressService";

// /dashboard/addresses : saare saved addresses. Add / Edit ka form map wale popup (LocationSelector) mein khulta hai.
export default function MyAddresses() {
  const toast = useToast();
  const confirm = useConfirm();
  const { addresses, current, selectAddress, removeAddress, makeDefault, openSelector } = useLocationCtx();

  if (addresses === null) return <Loader />;

  const run = async (fn, ok) => {
    try {
      await fn();
      toast(ok);
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
  };

  const del = async (a) => {
    const yes = await confirm({ title: "Address delete karna hai?", message: formatAddress(a).slice(0, 120), danger: true });
    if (yes) run(() => removeAddress(a), "Address delete ho gaya");
  };

  return (
    <div>
      <PageHeader
        title="My Addresses"
        subtitle="Delivery ke liye saved addresses"
        actions={
          <button onClick={() => openSelector({ mode: "add" })} className={btnPrimary}>
            <Plus size={16} /> Add New Address
          </button>
        }
      />

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <EmptyState
            icon={MapPin}
            title="Koi saved address nahi"
            text="Map se ya pincode se apna delivery address add karo."
            action={<button onClick={() => openSelector({ mode: "add" })} className={btnPrimary}>Add Address</button>}
          />
        </div>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">Abhi delivery: <b className="text-slate-800">{shortLocation(current)}</b></p>
          <div className="grid gap-4 md:grid-cols-2">
            {addresses.map((a) => (
              <SavedAddressCard
                key={a.id}
                address={a}
                selected={current?.id === a.id}
                onSelect={(x) => {
                  selectAddress(x);
                  toast("Is address par delivery hogi");
                }}
                onEdit={(x) => openSelector({ edit: x })}
                onDefault={(x) => run(() => makeDefault(x), "Default address set ho gaya")}
                onDelete={del}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
