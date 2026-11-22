import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

// Backend mein contact API nahi hai, isliye form aapke mail app mein khulta hai.
// SUPPORT_EMAIL ko apni email se badal do.
const SUPPORT_EMAIL = "support@shopmart.com";

export default function Contact() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const send = (e) => {
    e.preventDefault();
    const body = `${f.message}\n\n- ${f.name} (${f.email})`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("ShopMart support")}&body=${encodeURIComponent(body)}`;
  };

  const input = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-blue-500";

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-2">
      <div>
        <h1 className="text-3xl font-black text-slate-900">Contact Us</h1>
        <p className="mt-2 text-slate-600">Koi sawal ya dikkat ho to humein likho, hum jaldi jawab denge.</p>
        <ul className="mt-6 space-y-4 text-slate-700">
          <li className="flex items-center gap-3"><Mail className="text-blue-600" /> {SUPPORT_EMAIL}</li>
          <li className="flex items-center gap-3"><Phone className="text-blue-600" /> +91 90000 00000</li>
          <li className="flex items-center gap-3"><MapPin className="text-blue-600" /> India</li>
        </ul>
      </div>
      <form onSubmit={send} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <input required className={input} placeholder="Your name" value={f.name} onChange={set("name")} />
        <input required type="email" className={input} placeholder="Your email" value={f.email} onChange={set("email")} />
        <textarea
          required
          rows={5}
          placeholder="Message"
          value={f.message}
          onChange={set("message")}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
        />
        <button className="h-11 w-full rounded-xl bg-blue-600 font-semibold text-white">Send message</button>
      </form>
    </div>
  );
}
