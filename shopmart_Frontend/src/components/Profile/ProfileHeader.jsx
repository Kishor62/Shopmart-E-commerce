import { UserRound } from "lucide-react";

export default function ProfileHeader({ user }) {
  return (
    <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="h-32 bg-gradient-to-r from-orange-500 to-orange-300" />

      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
        <div className="-mt-14 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-orange-100 text-orange-600">
          <UserRound size={36} />
        </div>

        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-800">
            {user?.name || "My Profile"}
          </h1>

          <p className="mt-1 break-all text-sm text-gray-500">{user?.email}</p>

          {user?.role === "admin" && (
            <span className="mt-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
              Administrator
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
