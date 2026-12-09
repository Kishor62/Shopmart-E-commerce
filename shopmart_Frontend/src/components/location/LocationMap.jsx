import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Apna purple pin (leaflet ke default icon files bundler mein tootte hain, isliye SVG)
const pin = L.divIcon({
  className: "",
  iconSize: [34, 44],
  iconAnchor: [17, 42],
  html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg"><path d="M17 1C8.7 1 2 7.6 2 15.8 2 27 17 43 17 43s15-16 15-27.2C32 7.6 25.3 1 17 1z" fill="#7c3aed" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16" r="6" fill="#fff"/></svg>`,
});

const INDIA = [22.9, 79.6]; // jab tak user location na chune, sirf neutral India ka view (marker nahi dikhta)

function Clicks({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function Follow({ position }) {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 150); // modal khulne ke baad size theek karo
    return () => clearTimeout(t);
  }, [map]);
  useEffect(() => {
    if (!position) return;
    const c = map.getCenter();
    if (Math.abs(c.lat - position.lat) > 1e-5 || Math.abs(c.lng - position.lon) > 1e-5) {
      map.flyTo([position.lat, position.lon], Math.max(map.getZoom(), 16), { duration: 0.6 });
    }
  }, [position, map]);
  return null;
}

// position = { lat, lon } | null.  onChange(lat, lon) jab user marker drag kare ya map par click kare.
export default function LocationMap({ position, onChange, readOnly = false, height = "100%", className = "" }) {
  const markerRef = useRef(null);
  return (
    <div className={`relative overflow-hidden rounded-xl ${className}`} style={{ height }}>
      <MapContainer
        center={position ? [position.lat, position.lon] : INDIA}
        zoom={position ? 16 : 5}
        scrollWheelZoom={!readOnly}
        dragging={!readOnly}
        doubleClickZoom={!readOnly}
        touchZoom={!readOnly}
        zoomControl={!readOnly}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {!readOnly && <Clicks onPick={onChange} />}
        <Follow position={position} />
        {position && (
          <Marker
            ref={markerRef}
            position={[position.lat, position.lon]}
            icon={pin}
            draggable={!readOnly}
            eventHandlers={{
              dragend: () => {
                const ll = markerRef.current?.getLatLng();
                if (ll) onChange?.(ll.lat, ll.lng);
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
