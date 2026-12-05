import { Link } from "react-router-dom";
import { Package, Settings, ChevronRight } from "lucide-react";

const links = [
  {
    title: "Order History",
    description: "View and track your orders",
    path: "/order-history",
    icon: Package,
  },
  {
    title: "Account Settings",
    description: "Manage your account settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function ProfileQuickLinks() {
  return (
    <section className="rounded-2xl border bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-xl font-bold text-gray-800">Quick Links</h2>

      <div className="space-y-3">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <Link
              key={link.path}
              to={link.path}
              className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 transition hover:border-orange-300 hover:bg-orange-50"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-800">{link.title}</h3>

                <p className="mt-1 text-sm text-gray-500">{link.description}</p>
              </div>

              <ChevronRight size={20} className="text-gray-400" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
