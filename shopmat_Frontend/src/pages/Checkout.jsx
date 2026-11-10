import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth, getErrorMessage } from "../context/AuthContext";
import { api } from "../services/api";
import { inr } from "../lib/cartMath";
import CheckoutHeader from "../components/checkout/CheckoutHeader";
import PriceDetails from "../components/checkout/PriceDetails";
import BottomBar from "../components/checkout/BottomBar";
import { getSavedPin } from "../components/PincodeBar";

const EMPTY = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = "Enter full name";
  if (!/^[6-9]\d{9}$/.test(f.phone.trim()))
    e.phone = "Enter a valid 10 digit phone";
  if (f.line1.trim().length < 3) e.line1 = "Enter house no. / street";
  if (f.city.trim().length < 2) e.city = "Enter city";
  if (f.state.trim().length < 2) e.state = "Enter state";
  if (!/^\d{6}$/.test(f.pincode.trim())) e.pincode = "Pincode must be 6 digits";
  return e;
}

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const Field = ({ label, error, ...props }) => (
  <label className="block">
    <span className="mb-1 block text-sm font-medium text-slate-700">
      {label}
    </span>
    <input
      {...props}
      className={`h-11 w-full rounded-lg border px-3 outline-none focus:border-blue-500 ${error ? "border-red-400" : "border-slate-300"}`}
    />
    {error && (
      <span className="mt-0.5 block text-xs text-red-600">{error}</span>
    )}
  </label>
);

// STEP 2/3: Review Your Order (address)   STEP 3/3: Payment Method
export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, totals, clearCart, refreshCart } = useCart();

  const [step, setStep] = useState(2);
  const [addresses, setAddresses] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadingAddr, setLoadingAddr] = useState(true);
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState(false);
  const [form, setForm] = useState({ ...EMPTY, pincode: getSavedPin() });
  const [errors, setErrors] = useState({});
  const [method, setMethod] = useState("cod");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const pendingOrderId = useRef(null); // Razorpay cancel hone par wahi order dobara use hoga

  const selectedAddress = addresses.find((a) => a._id === selected);
  const payableItems = items.filter((i) => !i.unavailable);

  useEffect(() => {
    if (!user)
      navigate("/login", {
        state: { from: { pathname: "/checkout" } },
        replace: true,
      });
  }, [user, navigate]);

  useEffect(() => {
    if (items.length === 0 && !placing) navigate("/cart", { replace: true });
  }, [items.length, placing, navigate]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  useEffect(() => {
    let alive = true;
    api
      .get("/auth/me")
      .then((res) => {
        if (!alive) return;
        const list = res.data.user.addresses || [];
        setAddresses(list);
        setSelected(list[0]?._id || null);
        setAdding(list.length === 0);
      })
      .catch(() => alive && setAdding(true))
      .finally(() => alive && setLoadingAddr(false));
    return () => {
      alive = false;
    };
  }, []);

  const setField = (k) => (e) => {
    const v =
      k === "phone" || k === "pincode"
        ? e.target.value.replace(/\D/g, "")
        : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setError("");
    try {
      const body = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, v.trim()]),
      );
      if (!body.line2) delete body.line2;
      const res = await api.post("/auth/addresses", body);
      const list = res.data.addresses;
      setAddresses(list);
      setSelected(list[list.length - 1]._id);
      setForm({ ...EMPTY });
      setAdding(false);
      setChanging(false);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const deleteAddress = async (id) => {
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      const list = res.data.addresses;
      setAddresses(list);
      if (selected === id) setSelected(list[0]?._id || null);
      if (list.length === 0) setAdding(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const back = () => {
    if (step === 3) return setStep(2);
    navigate("/cart");
  };

  const toPayment = () => {
    if (!selectedAddress)
      return setError("Please select or add a delivery address");
    setError("");
    setStep(3);
    window.scrollTo({ top: 0 });
  };

  const finish = (orderId) => {
    clearCart();
    navigate(`/order-success/${orderId}`, { replace: true });
  };

  const placeOrder = async () => {
    if (placing || !selectedAddress) return;
    setPlacing(true);
    setError("");
    try {
      // 1) order banao (agar pehle se pending Razorpay order hai to wahi)
      let orderId = pendingOrderId.current;
      if (!orderId) {
        const { _id, id, ...address } = selectedAddress;
        const res = await api.post("/orders", {
          items: payableItems.map((i) => ({
            productId: i.id,
            quantity: i.quantity,
          })),
          shippingAddress: address,
          paymentMethod: method,
        });
        orderId = res.data.order._id || res.data.order.id;
        if (method === "razorpay") pendingOrderId.current = orderId;
      }

      if (method === "cod") return finish(orderId);

      // 2) Razorpay
      const ok = await loadRazorpay();
      if (!ok)
        throw new Error("Could not load payment gateway. Check your internet.");
      const { data: pay } = await api.post("/payment/create-order", {
        orderId,
      });

      const rzp = new window.Razorpay({
        key: pay.key,
        amount: pay.amount,
        currency: pay.currency,
        order_id: pay.razorpayOrderId,
        name: "ShopMart",
        description: "Order payment",
        prefill: pay.prefill,
        theme: { color: "#2563eb" },
        handler: async (r) => {
          try {
            await api.post("/payment/verify", {
              razorpay_order_id: r.razorpay_order_id,
              razorpay_payment_id: r.razorpay_payment_id,
              razorpay_signature: r.razorpay_signature,
            });
            finish(orderId);
          } catch (err) {
            setError(getErrorMessage(err));
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setError("Payment cancelled. You can try again.");
            setPlacing(false);
          },
        },
      });
      rzp.on("payment.failed", (r) => {
        setError(r?.error?.description || "Payment failed. Please try again.");
        setPlacing(false);
      });
      rzp.open();
    } catch (err) {
      setError(getErrorMessage(err) || err.message);
      setPlacing(false);
      refreshCart();
    }
  };

  const AddressText = ({ a }) => (
    <>
      <p className="font-semibold text-slate-900">{a.fullName}</p>
      <p className="text-slate-600">
        {a.line1}
        {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} - {a.pincode}
      </p>
      <p className="text-slate-600">Phone: {a.phone}</p>
    </>
  );

  const addressForm = (
    <form
      onSubmit={saveAddress}
      className="space-y-3 bg-white p-4 sm:rounded-2xl"
    >
      <h2 className="text-lg font-semibold">Add delivery address</h2>
      <Field
        label="Full name"
        value={form.fullName}
        onChange={setField("fullName")}
        error={errors.fullName}
      />
      <Field
        label="Phone"
        inputMode="numeric"
        maxLength={10}
        value={form.phone}
        onChange={setField("phone")}
        error={errors.phone}
      />
      <Field
        label="House no., street"
        value={form.line1}
        onChange={setField("line1")}
        error={errors.line1}
      />
      <Field
        label="Area / landmark (optional)"
        value={form.line2}
        onChange={setField("line2")}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="City"
          value={form.city}
          onChange={setField("city")}
          error={errors.city}
        />
        <Field
          label="State"
          value={form.state}
          onChange={setField("state")}
          error={errors.state}
        />
      </div>
      <Field
        label="Pincode"
        inputMode="numeric"
        maxLength={6}
        value={form.pincode}
        onChange={setField("pincode")}
        error={errors.pincode}
      />
      <div className="flex gap-3 pt-1">
        <button className="h-11 flex-1 rounded-xl bg-blue-600 font-semibold text-white">
          Save address
        </button>
        {addresses.length > 0 && (
          <button
            type="button"
            onClick={() => setAdding(false)}
            className="h-11 rounded-xl border border-slate-300 px-5 text-slate-700"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );

  const errorBox = error && (
    <p className="mx-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:mx-0">
      {error}
    </p>
  );

  return (
    <div className="min-h-screen bg-slate-100 pb-36 lg:pb-10">
      <CheckoutHeader
        title={step === 2 ? "Review your order" : "Payment method"}
        step={step}
        onBack={back}
      />

      <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-5 lg:px-4 lg:py-5">
        <div className="space-y-2.5">
          {/* ---------------- STEP 2 ---------------- */}
          {step === 2 && (
            <>
              {loadingAddr ? (
                <div className="h-32 animate-pulse bg-white sm:rounded-2xl" />
              ) : adding ? (
                addressForm
              ) : changing ? (
                <section className="bg-white p-4 sm:rounded-2xl">
                  <h2 className="mb-3 text-lg font-semibold">
                    Select delivery address
                  </h2>
                  <div className="space-y-3">
                    {addresses.map((a) => (
                      <div
                        key={a._id}
                        className={`flex items-start gap-3 rounded-xl border p-3 ${selected === a._id ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}
                      >
                        <button
                          onClick={() => {
                            setSelected(a._id);
                            setChanging(false);
                          }}
                          className="flex-1 text-left text-[15px]"
                        >
                          <AddressText a={a} />
                        </button>
                        <button
                          onClick={() => deleteAddress(a._id)}
                          aria-label="Delete address"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setAdding(true)}
                    className="mt-4 flex items-center gap-2 font-semibold text-blue-600"
                  >
                    <Plus size={18} /> Add new address
                  </button>
                </section>
              ) : (
                selectedAddress && (
                  <section className="bg-white p-4 sm:rounded-2xl">
                    <div className="flex items-center justify-between">
                      <h2 className="flex items-center gap-2 text-lg font-semibold">
                        <MapPin size={20} className="text-blue-600" /> Delivery
                        Address
                      </h2>
                      <button
                        onClick={() => setChanging(true)}
                        className="rounded-lg border border-slate-800 px-4 py-1.5 text-[15px] font-semibold"
                      >
                        Change
                      </button>
                    </div>
                    <div className="mt-3 text-[15px]">
                      <AddressText a={selectedAddress} />
                    </div>
                  </section>
                )
              )}

              {/* Items summary */}
              <section className="bg-white p-4 sm:rounded-2xl">
                <h2 className="mb-3 text-lg font-semibold">
                  Items ({totals.count})
                </h2>
                <div className="space-y-3">
                  {payableItems.map((i) => (
                    <div key={i.id} className="flex gap-3">
                      <img
                        src={i.image}
                        alt=""
                        className="h-16 w-16 rounded-lg border border-slate-100 bg-slate-50 object-contain"
                      />
                      <div className="min-w-0 flex-1 text-[15px]">
                        <p className="line-clamp-1 text-slate-800">{i.name}</p>
                        <p className="text-sm text-slate-500">
                          Qty: {i.quantity}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {inr(i.price * i.quantity)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
              {errorBox}
            </>
          )}

          {/* ---------------- STEP 3 ---------------- */}
          {step === 3 && (
            <>
              <section className="bg-white p-4 sm:rounded-2xl">
                <h2 className="mb-3 text-lg font-semibold">
                  Select Payment Method
                </h2>
                <div className="space-y-3">
                  {[
                    {
                      v: "cod",
                      title: "Cash on Delivery",
                      sub: "Pay when your order arrives",
                      Icon: Banknote,
                    },
                    {
                      v: "razorpay",
                      title: "Pay Online",
                      sub: "UPI, Cards, Netbanking, Wallets",
                      Icon: CreditCard,
                    },
                  ].map(({ v, title, sub, Icon }) => (
                    <label
                      key={v}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${method === v ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}
                    >
                      <Icon size={24} className="text-slate-700" />
                      <span className="flex-1">
                        <span className="block font-semibold text-slate-900">
                          {title}
                        </span>
                        <span className="block text-sm text-slate-500">
                          {sub}
                        </span>
                      </span>
                      <input
                        type="radio"
                        name="pay"
                        value={v}
                        checked={method === v}
                        onChange={() => setMethod(v)}
                        className="h-5 w-5 accent-blue-600"
                      />
                    </label>
                  ))}
                </div>
              </section>

              {selectedAddress && (
                <section className="bg-white p-4 text-[15px] sm:rounded-2xl">
                  <h2 className="mb-2 flex items-center gap-2 font-semibold">
                    <CheckCircle2 size={18} className="text-emerald-600" />{" "}
                    Delivering to
                  </h2>
                  <AddressText a={selectedAddress} />
                </section>
              )}
              {errorBox}
            </>
          )}
        </div>

        <div className="mt-2.5 space-y-3 lg:sticky lg:top-20 lg:mt-0">
          <PriceDetails
            totals={totals}
            collapsible={step === 3}
            id="price-details"
          />
          <div className="hidden lg:block">
            <button
              onClick={step === 2 ? toPayment : placeOrder}
              disabled={placing || (step === 2 && (adding || !selectedAddress))}
              className="h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {step === 2
                ? "Continue"
                : placing
                  ? "Placing order…"
                  : "Place Order"}
            </button>
          </div>
        </div>
      </div>

      <BottomBar
        amount={inr(totals.orderTotal)}
        buttonText={
          step === 2 ? "Continue" : placing ? "Placing…" : "Place Order"
        }
        onClick={step === 2 ? toPayment : placeOrder}
        disabled={placing || (step === 2 && (adding || !selectedAddress))}
        onViewDetails={() =>
          document
            .getElementById("price-details")
            ?.scrollIntoView({ behavior: "smooth" })
        }
      />
    </div>
  );
}
