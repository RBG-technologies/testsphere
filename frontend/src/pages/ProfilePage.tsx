import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, MapPin, Plus, Trash2, User as UserIcon } from 'lucide-react';
import { ApiError, apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { Address } from '../types';

export const ProfilePage: React.FC = () => {
  const { refreshUser, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [newAddr, setNewAddr] = useState({
    label: 'Office',
    fullName: '',
    phone: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
  });

  const loadProfile = useCallback(async () => {
    try {
      const res = await apiRequest<{
        profile: { fullName: string; email: string; phone: string };
        addresses: Address[];
      }>('/profile');
      setFullName(res.profile.fullName);
      setEmail(res.profile.email);
      setPhone(res.profile.phone || '');
      setAddresses(res.addresses);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to load profile.', 'error');
    }
  }, [showToast]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName, phone }),
      });
      await refreshUser();
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to update profile.', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated successfully!', 'success');
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Could not change password.', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/profile/addresses', {
        method: 'POST',
        body: JSON.stringify(newAddr),
      });
      setNewAddr({
        label: 'Home',
        fullName: '',
        phone: '',
        line1: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false,
      });
      showToast('Address added!', 'success');
      await loadProfile();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to add address.', 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    try {
      await apiRequest(`/profile/addresses/${id}`, { method: 'DELETE' });
      showToast('Address deleted.', 'info');
      await loadProfile();
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Failed to delete address.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Account Profile &amp; Addresses</h1>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleSaveProfile} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-indigo-600" /> Personal Information
          </h2>
          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-600 mb-1">
              Email Address
            </label>
            <input
              id="prof-email"
              value={email}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-600 mb-1">
              Full Name
            </label>
            <input
              id="prof-name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              data-testid="profile-fullname"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-slate-600 mb-1">
              Phone Number
            </label>
            <input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              data-testid="profile-phone"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            data-testid="save-profile-button"
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Changes
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-indigo-600" /> Change Password
          </h2>
          <div>
            <label htmlFor="curr-pass" className="block text-xs font-semibold text-slate-600 mb-1">
              Current Password
            </label>
            <input
              id="curr-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              data-testid="current-password-input"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="new-pass" className="block text-xs font-semibold text-slate-600 mb-1">
              New Password
            </label>
            <input
              id="new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              data-testid="new-password-input"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            data-testid="change-password-button"
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Update Password
          </button>
        </form>
      </div>

      {/* Address Book */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-indigo-600" /> Saved Addresses
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" data-testid="addresses-list">
          {addresses.map((a) => (
            <div key={a.id} className="flex items-start justify-between rounded-xl border border-slate-200 p-4 text-sm">
              <div>
                <p className="font-bold text-slate-900">
                  {a.label} {a.isDefault && <span className="ml-2 text-xs text-indigo-600">(Default)</span>}
                </p>
                <p className="text-slate-700 mt-1">{a.fullName}</p>
                <p className="text-slate-600">{a.line1}</p>
                <p className="text-slate-600">
                  {a.city}, {a.state} {a.postalCode}
                </p>
                <p className="text-xs text-slate-500 mt-1">{a.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => a.id && void handleDeleteAddress(a.id)}
                aria-label={`Delete ${a.label} address`}
                data-testid={`delete-address-${a.id}`}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddress} className="border-t border-slate-200 pt-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-indigo-600" /> Add New Address
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              placeholder="Label (Home / Office)"
              value={newAddr.label}
              onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
              data-testid="addr-label"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Full Name *"
              value={newAddr.fullName}
              onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
              data-testid="addr-fullname"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Phone *"
              value={newAddr.phone}
              onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
              data-testid="addr-phone"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Street Address *"
              value={newAddr.line1}
              onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
              data-testid="addr-line1"
              className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="City *"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              data-testid="addr-city"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="State *"
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              data-testid="addr-state"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="PIN Code *"
              value={newAddr.postalCode}
              onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })}
              data-testid="addr-postal"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={newAddr.isDefault}
                onChange={(e) => setNewAddr({ ...newAddr, isDefault: e.target.checked })}
                data-testid="addr-default"
              />
              Set as default
            </label>
          </div>
          <button
            type="submit"
            data-testid="add-address-button"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save Address
          </button>
        </form>
      </div>
    </div>
  );
};
