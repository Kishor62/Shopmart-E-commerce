import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {api} from "../../api";
import { useAuth, getErrorMessage } from "../../context/AuthContext";

import ProfileSidebar from "../../components/Profile/ProfileSidebar";
import ProfileHeader from "../../components/Profile/ProfileHeader";
import PersonalDetails from "../../components/Profile/PersonalDetails";
import SavedAddresses from "../../components/Profile/SavedAddresses";
import ProfileQuickLinks from "../../components/Profile/ProfileQuickLinks";

export default function Profile() {
  const { user, logout, isAdmin, refreshUser } = useAuth();

  const navigate = useNavigate();

  const currentUser = user || {};

  const [name, setName] = useState(currentUser.name || "");
  const [phone, setPhone] = useState(currentUser.phone || "");

  const [addresses, setAddresses] = useState(currentUser.addresses || []);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    setName(currentUser.name || "");
    setPhone(currentUser.phone || "");
    setAddresses(currentUser.addresses || []);
  }, [currentUser.name, currentUser.phone, currentUser.addresses]);

  // Update profile
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }

    if (phone && phone.length !== 10) {
      alert("Please enter a valid 10 digit phone number");
      return;
    }

    try {
      setSaving(true);

      await api.patch("/auth/me", {
        name: name.trim(),
        phone: phone.trim(),
      });

      await refreshUser();

      alert("Profile updated successfully");
    } catch (error) {
      alert(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  // Remove saved address
  const handleRemoveAddress = async (id) => {
    if (!id) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove this address?",
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const res = await api.delete(`/auth/addresses/${id}`);

      setAddresses(res.data.addresses || []);

      await refreshUser();
    } catch (error) {
      alert(getErrorMessage(error));
    } finally {
      setDeletingId(null);
    }
  };

  // Logout
  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">My Account</h1>

          <p className="mt-2 text-gray-500">
            Manage your profile and account information
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_1fr]">
          <ProfileSidebar
            user={currentUser}
            isAdmin={isAdmin}
            onLogout={handleLogout}
          />

          <main className="min-w-0 space-y-6">
            <ProfileHeader user={currentUser} />

            <PersonalDetails
              name={name}
              setName={setName}
              phone={phone}
              setPhone={setPhone}
              email={currentUser.email}
              saving={saving}
              onSave={handleSaveProfile}
            />

            <SavedAddresses
              addresses={addresses}
              onRemove={handleRemoveAddress}
              deletingId={deletingId}
            />

            <ProfileQuickLinks />
          </main>
        </div>
      </div>
    </div>
  );
}
