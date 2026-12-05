import { MapPin, Trash2 } from "lucide-react";

export default function SavedAddresses({
  addresses = [],
  onRemove,
  deletingId,
}) {
  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">Saved Addresses</h2>
        <p className="mt-1 text-sm text-gray-500">
          Your saved delivery addresses
        </p>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <MapPin className="mx-auto mb-3 text-gray-400" size={32} />

          <p className="font-medium text-gray-700">No saved addresses</p>

          <p className="mt-1 text-sm text-gray-500">
            Your saved addresses will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <div
              key={address._id || address.id}
              className="rounded-xl border border-gray-200 p-4"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 font-semibold text-gray-800">
                  <MapPin size={18} className="text-orange-500" />
                  {address.fullName || "Delivery Address"}
                </div>

                <button
                  type="button"
                  onClick={() => onRemove(address._id || address.id)}
                  disabled={deletingId === (address._id || address.id)}
                  className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                  aria-label="Remove address"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="space-y-1 text-sm leading-6 text-gray-600">
                <p>{address.line1}</p>

                {address.line2 && <p>{address.line2}</p>}

                <p>
                  {address.city}, {address.state} - {address.pincode}
                </p>

                {address.phone && <p>Phone: {address.phone}</p>}
              </div>

              {deletingId === (address._id || address.id) && (
                <p className="mt-2 text-xs text-gray-500">
                  Removing address...
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
