import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { ErrorNote, Loader, Panel } from "../../../components/dashboard/DashboardCard";
import TrackingTimeline from "../../../components/orders/TrackingTimeline";
import { addressLines, itemImage, itemName, orderAddress, orderItems, orderNo } from "../../../components/dashboard/format";

// Map ka code (leaflet) tabhi download hota hai jab tracking page khule
const LocationMap = lazy(() => import("../../../components/location/LocationMap"));

const DONE = /delivered|cancel/i;

// /dashboard/orders/:id/track
// Map par DELIVERY ki jagah dikhti hai (jahan order pahunchna hai). Rider ki live GPS location nahi dikhate,
// kyunki uske liye delivery partner ka GPS feed chahiye, jo abhi system mein nahi hai.
export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const timer = useRef();

  const load = useCallback(() => accountApi.order(id).then((o) => { setOrder(o); setError(""); return o; }).catch((e) => setError(getErrorMessage(e))), [id]);

  useEffect(() => {
    let dead = false;
    const tick = async () => {
      const o = await load();
      if (!dead && o && !DONE.test(o.status || "")) timer.current = setTimeout(tick, 30000); // jab tak deliver nahi hota, har 30 second mein status
    };
    tick();
    return () => {
      dead = true;
      clearTimeout(timer.current);
    };
  }, [load]);

  const addr = order && orderAddress(order);
  const lat = addr && (addr.latitude ?? addr.lat);
  const lon = addr && (addr.longitude ?? addr.lng ?? addr.lon);
  const hasPos = Number.isFinite(Number(lat)) && Number.isFinite(Number(lon)) && lat !== null && lon !== null;

  // Delivery partner ki info (agar backend ne di ho)
  const c = order && (order.courier ?? order.deliveryPartner ?? order.delivery ?? null);
  const cName = c?.name ?? order?.courierName;
  const cPhone = c?.phone ?? c?.mobile ?? order?.courierPhone;
  const awb = c?.trackingId ?? c?.awb ?? order?.trackingId ?? order?.awb;

  const items = order ? orderItems(order) : [];

  return (
    <div className="mx-auto max-w-xl">
      <Link to="/dashboard/orders" className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare orders
      </Link>
      <h1 className="mb-4 text-2xl font-black text-slate-900">Order Tracking</h1>

      <ErrorNote>{error}</ErrorNote>
      {!order && !error && <Loader />}

      {order && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-3">
            <div className="flex min-w-0 items-center gap-3">
              {items[0] && itemImage(items[0]) && <img src={itemImage(items[0])} alt="" className="h-12 w-12 rounded-xl bg-slate-100 object-cover" />}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{items[0] ? itemName(items[0]) : "Order"}{items.length > 1 ? ` +${items.length - 1}` : ""}</p>
                <p className="text-xs text-slate-500">Order {orderNo(order)}</p>
              </div>
            </div>
            <Link to={`/dashboard/orders/${id}`} className="shrink-0 text-xs font-bold text-indigo-600">Details</Link>
          </div>

          {hasPos && !DONE.test(order.status || "") && (
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <Suspense fallback={<div className="h-48 animate-pulse bg-slate-100" />}>
                <LocationMap position={{ lat: Number(lat), lon: Number(lon) }} readOnly height="12rem" className="!rounded-none" />
              </Suspense>
              <span className="absolute bottom-3 left-3 z-[500] inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow">
                <MapPin size={14} className="text-purple-600" /> Delivery location
              </span>
            </div>
          )}

          {(cName || awb) && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{cName || "Delivery partner"}</p>
                <p className="text-xs text-slate-500">{awb ? `Tracking ID: ${awb}` : "Delivery partner"}</p>
              </div>
              {cPhone && (
                <a href={`tel:${cPhone}`} aria-label="Delivery partner ko call karo" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-600 text-white hover:bg-indigo-700">
                  <Phone size={18} />
                </a>
              )}
            </div>
          )}

          <Panel title="Order status">
            <TrackingTimeline order={order} />
          </Panel>

          {addr && (
            <Panel title="Delivery address">
              <p className="text-sm leading-relaxed text-slate-600">{addressLines(addr).join(", ")}</p>
            </Panel>
          )}

          {!DONE.test(order.status || "") && <p className="text-center text-xs text-slate-400">Status apne aap update hota rehta hai.</p>}
        </div>
      )}
    </div>
  );
}
