import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Truck, CreditCard, Wallet, ChevronRight, X } from 'lucide-react';
import { partnerData } from '../../Data/data'; // keep only for accountMenu
import { getProfile, updateAvailability, updateProfile } from '../../services/deliveryService';
const iconMap = {
  user: User,
  truck: Truck,
  document: CreditCard,
  earnings: Wallet,
};

const DeliveryPartnerProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [togglingDuty, setTogglingDuty] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'personal' | 'vehicle' | 'documents' | null
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(
    () =>
      getProfile()
        .then((res) => setProfile(res.data))
        .catch(() => navigate('/login')),
    [navigate]
  );

  useEffect(() => {
    loadProfile().finally(() => setLoading(false));
  }, [loadProfile]);

  const handleToggleDuty = async () => {
    if (!profile || togglingDuty) return;
    setTogglingDuty(true);
    try {
      const res = await updateAvailability(!profile.isAvailable);
      setProfile((prev) => ({
        ...prev,
        isAvailable: res.data.isAvailable,
        dutyStatus: res.data.isAvailable ? 'ON DUTY' : 'OFF DUTY',
      }));
    } catch (err) {
      alert(err.message);
    } finally {
      setTogglingDuty(false);
    }
  };

  const handleOpenSection = (itemId) => {
    if (!profile) return;
    if (itemId === 'personal') {
      setFormState({
        name: profile.personalDetails?.fullName || '',
        email: profile.personalDetails?.email || '',
        emergencyContact: profile.personalDetails?.emergencyContact || '',
        currentAddress: profile.personalDetails?.currentAddress || '',
        city: profile.personalDetails?.city || '',
      });
      setActiveModal('personal');
    } else if (itemId === 'vehicle') {
      setFormState({
        vehicleType: profile.vehicleType || '',
        vehicleNumber: profile.vehicleNumber || '',
      });
      setActiveModal('vehicle');
    } else if (itemId === 'documents') {
      setFormState({
        identityDocumentUrl: profile.identityDocumentUrl || '',
      });
      setActiveModal('documents');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {};
      for (const [k, v] of Object.entries(formState)) {
        if (typeof v === 'string' && v.trim() !== '') {
          payload[k] = v.trim();
        }
      }
      await updateProfile(payload);
      await loadProfile();
      setActiveModal(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

if (loading) return <div className="p-8 text-center">Loading profile...</div>;
if (!profile) return null;

const stats = [
  { id: 1, value: profile.stats.deliveredToday, label: 'Delivered today' },
  { id: 2, value: `${profile.stats.successRate}%`, label: 'Success rate' },
  { id: 3, value: profile.stats.partnerRating, label: 'Partner rating' },
];
const { accountMenu } = partnerData;
  return (
    <div className="min-h-screen bg-[#fcfbf4] flex flex-col justify-between text-[#1f2937] font-sans">
      {/* Main Content Container */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-4 pb-12">
        {/* Hardcoded Page Header */}
        <div className="mb-5 text-left">
          <h1 className="!text-2xl sm:text-[28px] font-bold !text-[#1e2532] tracking-tight !mb-2">
            Delivery partner profile
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Your delivery partner account.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Dynamic Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {stats.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-gray-200/80 rounded-2xl py-6 px-4 text-center shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
                >
                  <div className="text-2xl sm:text-[26px] font-bold text-[#1b462d]">
                    {item.value}
                  </div>
                  <div className="text-xs text-gray-500 mt-1.5 font-medium">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Account & Work Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] text-left">
              <h2 className="text-base font-bold !text-[#1e2532] mb-2">
                Account &amp; work
              </h2>

              <div className="divide-y divide-gray-100">
                {accountMenu
                  .filter((item) => item.id !== 'earnings')
                  .map((item) => {
                    const IconComponent = iconMap[item.icon] || User;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleOpenSection(item.id)}
                        className="w-full py-4 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors rounded-lg px-2 -mx-2 group cursor-pointer"
                      >
                      <div className="flex items-center gap-3.5">
                        <IconComponent className="w-[18px] h-[18px] text-[#1b462d] stroke-[1.75]" />
                        <span className="text-sm font-semibold text-[#1e2532]">
                          {item.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hardcoded Help & Support Card */}
            <div className="bg-white border border-gray-200/80 rounded-2xl px-6 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <button
                onClick={() => console.log('Navigate to /support')}
                className="w-full py-1 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors rounded-lg px-2 -mx-2 group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <User className="w-[18px] h-[18px] text-[#1b462d] stroke-[1.75]" />
                  <span className="text-sm font-semibold text-[#1e2532]">
                    Help &amp; support
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
              </button>
            </div>
          </div>

          {/* Right Column: Delivery Partner Card (4 cols) */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-gray-200/80 text-left rounded-2xl p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
              <h2 className="text-base font-bold !text-[#1e2532] mb-5">
                Delivery Partner
              </h2>

              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-full bg-[#e6efe9] flex items-center justify-center shrink-0">
                  <User className="w-7 h-7 text-[#1b462d] stroke-[1.75]" />
                </div>

                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1.5">
                    Partner ID: {profile.partnerCode}
                  </p>
                  <span className="inline-block bg-[#e6efe9] text-[#1b462d] text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full uppercase">
                    {profile.verificationBadge}
                  </span>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleToggleDuty}
                  disabled={togglingDuty}
                  className={`inline-block text-[10px] font-bold tracking-wider px-3 py-1 rounded-full uppercase cursor-pointer transition-colors disabled:opacity-50 ${
                    profile.isAvailable
                      ? 'bg-[#e6efe9] text-[#1b462d] hover:bg-[#d5e7db]'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {togglingDuty ? 'Updating...' : profile.dutyStatus}
                </button>
                <p className="text-[11px] text-gray-400 mt-2">
                  Click badge to toggle duty status
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Edit Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-gray-200 text-left">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#1e2532]">
                {activeModal === 'personal' && 'Personal details'}
                {activeModal === 'vehicle' && 'Vehicle details'}
                {activeModal === 'documents' && 'Documents & verification'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-3">
              {activeModal === 'personal' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full name</label>
                    <input
                      type="text"
                      value={formState.name || ''}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={formState.email || ''}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Emergency contact</label>
                    <input
                      type="text"
                      value={formState.emergencyContact || ''}
                      onChange={(e) => setFormState({ ...formState, emergencyContact: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Current address</label>
                    <input
                      type="text"
                      value={formState.currentAddress || ''}
                      onChange={(e) => setFormState({ ...formState, currentAddress: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">City</label>
                    <input
                      type="text"
                      value={formState.city || ''}
                      onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              {activeModal === 'vehicle' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Vehicle type</label>
                    <input
                      type="text"
                      value={formState.vehicleType || ''}
                      onChange={(e) => setFormState({ ...formState, vehicleType: e.target.value })}
                      placeholder="e.g. Motorcycle"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Vehicle number</label>
                    <input
                      type="text"
                      value={formState.vehicleNumber || ''}
                      onChange={(e) => setFormState({ ...formState, vehicleNumber: e.target.value })}
                      placeholder="e.g. TS 09 AB 1234"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              {activeModal === 'documents' && (
                <>
                  <div className="text-xs text-gray-500">
                    Verification status:{' '}
                    <span className="font-bold text-[#1b462d]">{profile.verificationBadge}</span>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Identity document URL</label>
                    <input
                      type="url"
                      value={formState.identityDocumentUrl || ''}
                      onChange={(e) =>
                        setFormState({ ...formState, identityDocumentUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-[#1b462d] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hardcoded Footer */}
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 pb-6">
        <div className="border-t border-gray-200/80 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <span>Aarogita - Freshness, delivered daily.</span>
          <span>Help &amp; support - Your privacy</span>
        </div>
      </footer>
    </div>
  );
};

export default DeliveryPartnerProfile;