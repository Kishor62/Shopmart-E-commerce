// Delivery location ka poora state: saved addresses, navbar ka "Delivering to", aur location popup khulna/band hona.
// Provider ko AuthProvider ke andar lagana hai (App.jsx). Popup (LocationSelector) yahin se mount hota hai,
// isliye navbar, checkout ya dashboard kahin se bhi `openSelector()` chal jaata hai.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "./AuthContext";
import { addressApi, shortLocation } from "../services/addressService";
import LocationSelector from "../components/location/LocationSelector";

const Ctx = createContext(null);
export const useLocationCtx = () => useContext(Ctx);

const KEY_ID = "shopmart:addressId";
const KEY_GUEST = "shopmart:guestLocation";
const read = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
};

export function LocationProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id ?? user?._id ?? null;
  const [addresses, setAddresses] = useState(null); // null = load ho raha hai (ya login nahi)
  const [selectedId, setSelectedId] = useState(() => read(KEY_ID));
  const [guest, setGuest] = useState(() => {
    try {
      return JSON.parse(read(KEY_GUEST) || "null");
    } catch {
      return null;
    }
  });
  const [ui, setUi] = useState({ open: false });
  const [toastMsg, setToastMsg] = useState(null);
  const timer = useRef();

  const notify = useCallback((text, type = "success") => {
    setToastMsg({ text, type });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) return [];
    const list = await addressApi.list();
    setAddresses(list);
    return list;
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setAddresses(null);
      return;
    }
    refresh().catch(() => setAddresses([]));
  }, [userId, refresh]);

  // Jo address "Delivering to" mein dikhna hai: user ka chuna hua > default > pehla > guest ki chuni location
  const current = useMemo(() => {
    if (userId && addresses?.length) return addresses.find((a) => a.id === selectedId) || addresses.find((a) => a.isDefault) || addresses[0];
    return guest || null;
  }, [userId, addresses, selectedId, guest]);

  const selectAddress = useCallback((a) => {
    setSelectedId(a.id);
    write(KEY_ID, a.id);
  }, []);

  const setGuestLocation = useCallback((loc) => {
    setGuest(loc);
    write(KEY_GUEST, JSON.stringify(loc));
  }, []);

  const applyList = (list) => {
    setAddresses(list);
    return list;
  };

  const removeAddress = useCallback(async (a) => applyList(await addressApi.remove(a.id)), []);
  const makeDefault = useCallback(async (a) => applyList(await addressApi.setDefault(a.id)), []);

  // opts: { mode: "add" } | { edit: address } | {}   onSaved(address) milta hai jab address save ho jaye
  const openSelector = useCallback((opts = {}) => setUi({ open: true, ...opts }), []);
  const closeSelector = useCallback(() => setUi({ open: false }), []);

  const onSaved = useCallback(
    ({ address, addresses: list }) => {
      setAddresses(list);
      if (address) selectAddress(address); // naya/edit kiya hua address hi delivery address ban jata hai
      notify(ui.edit ? "Address update ho gaya" : "Address save ho gaya");
      ui.onSaved?.(address);
      setUi({ open: false });
    },
    [selectAddress, notify, ui]
  );

  const value = useMemo(
    () => ({
      user,
      addresses,
      current,
      label: shortLocation(current),
      selectAddress,
      setGuestLocation,
      removeAddress,
      makeDefault,
      refresh,
      openSelector,
      closeSelector,
      notify,
    }),
    [user, addresses, current, selectAddress, setGuestLocation, removeAddress, makeDefault, refresh, openSelector, closeSelector, notify]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      {ui.open && <LocationSelector ui={ui} onClose={closeSelector} onSaved={onSaved} />}
      {toastMsg && (
        <div role="status" className={`fixed bottom-24 left-1/2 z-[3000] -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg md:bottom-6 ${toastMsg.type === "error" ? "bg-red-600" : "bg-slate-900"}`}>
          {toastMsg.text}
        </div>
      )}
    </Ctx.Provider>
  );
}
