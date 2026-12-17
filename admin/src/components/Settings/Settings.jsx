
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Settings as SettingsIcon,
  ShoppingBag,
  Truck,
  Wallet,
  Headset,
  ShieldCheck,
  Clock,
  RefreshCcw,
  Save,
  RotateCcw,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  ChevronRight,
  SlidersHorizontal,
  Wrench,
  X,
  Phone,
  CalendarClock,
  IndianRupee,
} from "lucide-react";

import settingsService from "../../services/settingsService";

const CATEGORY_CONFIG = [
  {
    id: "orders",
    title: "Orders & Cutoffs",
    description: "Manage order timings and advance booking rules.",
    icon: ShoppingBag,
    keys: ["ORDER_CUTOFF_TIME"],
  },
  {
    id: "delivery",
    title: "Delivery Settings",
    description: "Configure delivery slots and delivery charges.",
    icon: Truck,
    keys: ["DELIVERY_SLOTS", "DELIVERY_CHARGES"],
  },
  {
    id: "subscription",
    title: "Subscription Settings",
    description: "Manage grace periods and renewal policies.",
    icon: RefreshCcw,
    keys: ["GRACE_PERIOD_POLICY"],
  },
  {
    id: "wallet",
    title: "Wallet Settings",
    description: "Configure recharge limits and wallet balance rules.",
    icon: Wallet,
    keys: ["WALLET_RULES"],
  },
  {
    id: "support",
    title: "Support & Contact",
    description: "Manage customer care and emergency contact details.",
    icon: Headset,
    keys: ["SUPPORT_CONTACT"],
  },
  {
    id: "maintenance",
    title: "System & Maintenance",
    description: "Manage platform maintenance mode.",
    icon: ShieldCheck,
    keys: ["MAINTENANCE_MODE"],
  },
];

const FIELD_LABELS = {
  pauseCutoff: "Pause & Modification Cutoff",
  orderCutoff: "One-Time Order Cutoff",
  advanceNoticeHours: "Advance Notice (Hours)",
  morning: "Morning Delivery",
  evening: "Evening Delivery",
  start: "Start Time",
  end: "End Time",
  targetTime: "Target Delivery Time",
  label: "Delivery Slot Label",
  gracePeriodDays: "Grace Period (Days)",
  chargePerDay: "Charge Per Day (₹)",
  autoRenewNoticeHours: "Auto Renewal Notice (Hours)",
  minRechargeAmount: "Minimum Recharge Amount (₹)",
  lowBalanceThreshold: "Low Balance Alert (₹)",
  smartTopUpPresets: "Smart Top-up Presets (₹)",
  subscriptionDeliveryCharge: "Subscription Delivery Charge (₹)",
  oneTimeMinFreeDeliveryAmount: "Minimum Order for Free Delivery (₹)",
  standardDeliveryCharge: "Standard Delivery Charge (₹)",
  phone: "Support Phone",
  email: "Support Email",
  whatsapp: "WhatsApp Number",
  operatingHours: "Operating Hours",
  emergencyPhone: "Emergency Contact",
  isMaintenance: "Enable Maintenance Mode",
  message: "Maintenance Message",
  allowedIps: "Allowed IP Addresses",
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const getLabel = (key = "") => {
  if (!key || typeof key !== "string") {
    return "Unknown Field";
  }

  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};
const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const getSnapshot = (items) =>
  Object.fromEntries(
    items.map((item) => [
      item.key,
      JSON.stringify({
        value: item.value,
        description: item.description || "",
      }),
    ])
  );

const Settings = () => {
  const [settings, setSettings] = useState([]);
  const [originalSettings, setOriginalSettings] = useState({});
  const [activeCategory, setActiveCategory] = useState("orders");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingKey, setSavingKey] = useState("");
  const [resetting, setResetting] = useState(false);
  const [deletingKey, setDeletingKey] = useState("");

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  // Fetch all settings
  const loadSettings = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      const response = await settingsService.getAllSettings();
      const data = Array.isArray(response) ? response : [];

      setSettings(data);
      setOriginalSettings(getSnapshot(data));

      return data;
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
      return null;
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Active category
  const activeConfig = CATEGORY_CONFIG.find(
    (category) => category.id === activeCategory
  );

  const ActiveIcon = activeConfig?.icon || SettingsIcon;

  // Detect unsaved changes in both values and descriptions
  const changedKeys = useMemo(
    () =>
      settings
        .filter((item) => {
          const current = JSON.stringify({
            value: item.value,
            description: item.description || "",
          });

          return originalSettings[item.key] !== current;
        })
        .map((item) => item.key),
    [settings, originalSettings]
  );

  const isDirty = (key) => changedKeys.includes(key);

  // Update nested setting value
  const updateSettingValue = (settingKey, path, value) => {
    setSettings((previous) =>
      previous.map((setting) => {
        if (setting.key !== settingKey) return setting;

        const updatedValue = clone(setting.value);
        let target = updatedValue;

        for (let i = 0; i < path.length - 1; i++) {
          target = target[path[i]];
        }

        target[path[path.length - 1]] = value;

        return {
          ...setting,
          value: updatedValue,
        };
      })
    );
  };

  // Update description
  const updateDescription = (settingKey, description) => {
    setSettings((previous) =>
      previous.map((item) =>
        item.key === settingKey
          ? { ...item, description }
          : item
      )
    );
  };

  // Save one setting
  const saveSetting = async (setting) => {
    try {
      setSavingKey(setting.key);
      setMessage(null);

      await settingsService.updateSetting(
        setting.key,
        setting.value,
        setting.description
      );

      setOriginalSettings((previous) => ({
        ...previous,
        [setting.key]: JSON.stringify({
          value: setting.value,
          description: setting.description || "",
        }),
      }));

      setMessage({
        type: "success",
        text: `${setting.key} updated successfully.`,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setSavingKey("");
    }
  };

  // Save all changed settings
  const saveAllSettings = async () => {
    const changedSettings = settings.filter((item) =>
      changedKeys.includes(item.key)
    );

    if (!changedSettings.length) {
      setMessage({
        type: "success",
        text: "All settings are already up to date.",
      });
      return;
    }

    try {
      setSaving(true);
      setMessage(null);

      await settingsService.bulkUpdateSettings(
        changedSettings.map((item) => ({
          key: item.key,
          value: item.value,
          description: item.description || "",
        }))
      );

      setOriginalSettings((previous) => {
        const next = { ...previous };

        changedSettings.forEach((item) => {
          next[item.key] = JSON.stringify({
            value: item.value,
            description: item.description || "",
          });
        });

        return next;
      });

      setMessage({
        type: "success",
        text: `${changedSettings.length} settings saved successfully.`,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  };

  // Reset standard settings
  const resetDefaults = async () => {
    try {
      setResetting(true);
      setConfirmAction(null);
      setMessage(null);

      await settingsService.resetToDefaults();
      const data = await loadSettings(false);

      if (data) {
        setMessage({
          type: "success",
          text: "Standard settings restored to official defaults.",
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setResetting(false);
    }
  };

  // Delete custom setting
  const deleteSetting = async (key) => {
    try {
      setDeletingKey(key);
      setConfirmAction(null);
      setMessage(null);

      await settingsService.deleteSetting(key);
      const data = await loadSettings(false);

      if (data) {
        setMessage({
          type: "success",
          text: `${key} deleted successfully.`,
        });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setDeletingKey("");
    }
  };

  // Discard unsaved changes
  const discardChanges = () => {
    const restored = settings.map((item) => {
      const original = originalSettings[item.key];

      if (!original) return item;

      try {
        const parsed = JSON.parse(original);

        return {
          ...item,
          value: clone(parsed.value),
          description: parsed.description,
        };
      } catch {
        return item;
      }
    });

    setSettings(restored);
    setMessage({
      type: "success",
      text: "Unsaved changes discarded.",
    });
  };

  // Search settings
  const visibleSettings = settings.filter((setting) => {
    const matchesCategory = activeConfig?.keys.includes(setting.key);

    const matchesSearch =
      !search ||
      setting.key.toLowerCase().includes(search.toLowerCase()) ||
      (setting.description || "")
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Recursive field renderer
  const renderField = (setting, value, path = []) => {
    if (value === null || value === undefined) return null;

    const key = path[path.length - 1];
    const label = getLabel(key);

    // Nested object
    if (typeof value === "object" && !Array.isArray(value)) {
      return (
        <div
          key={path.join(".")}
          className="col-span-full rounded-xl border border-[#edf0e9] bg-[#fdfefb] p-4"
        >
          {path.length > 0 && (
            <h4 className="mb-4 text-sm font-bold text-[#27563b]">
              {label}
            </h4>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Object.entries(value).map(([childKey, childValue]) =>
              renderField(setting, childValue, [...path, childKey])
            )}
          </div>
        </div>
      );
    }

    // Array fields
    if (Array.isArray(value)) {
      const isNumericArray =
        value.length > 0
          ? typeof value[0] === "number"
          : key === "smartTopUpPresets";

      return (
        <div
          key={path.join(".")}
          className="col-span-full"
        >
          <label className="mb-2 block text-xs font-bold text-[#57675b]">
            {label}
          </label>

          <div className="flex flex-wrap gap-2">
            {value.map((item, index) => (
              <div
                key={index}
                className="flex w-full max-w-[220px] items-center gap-2"
              >
                <input
                  type={isNumericArray ? "number" : "text"}
                  min={isNumericArray ? 0 : undefined}
                  value={item}
                  onChange={(e) => {
                    const next = [...value];

                    next[index] = isNumericArray
                      ? e.target.value === ""
                        ? 0
                        : Number(e.target.value)
                      : e.target.value;

                    updateSettingValue(setting.key, path, next);
                  }}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-[#e1e7df] bg-white px-3 text-sm text-[#2b4835] outline-none transition focus:border-[#508466] focus:ring-2 focus:ring-[#20543f]/10"
                />

                <button
                  type="button"
                  onClick={() =>
                    updateSettingValue(
                      setting.key,
                      path,
                      value.filter((_, i) => i !== index)
                    )
                  }
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100"
                  title="Remove item"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              updateSettingValue(setting.key, path, [
                ...value,
                isNumericArray ? 0 : "",
              ])
            }
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-[#8ba994] bg-[#f4f8f3] px-3 py-2 text-xs font-bold text-[#286044] transition hover:bg-[#eaf3eb]"
          >
            <Plus size={15} />
            Add item
          </button>
        </div>
      );
    }

    // Boolean toggle
    if (typeof value === "boolean") {
      return (
        <div
          key={path.join(".")}
          className="col-span-full flex items-center justify-between gap-4 rounded-xl border border-[#edf0e9] bg-[#f7f9f5] p-4"
        >
          <div>
            <label className="block text-xs font-bold text-[#365440]">
              {label}
            </label>

            <span className="mt-1 block text-[11px] text-[#89958b]">
              {value ? "Currently enabled" : "Currently disabled"}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={value}
            onClick={() =>
              updateSettingValue(setting.key, path, !value)
            }
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
              value ? "bg-[#2e704b]" : "bg-[#cbd2cb]"
            }`}
          >
            <span
              className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-all ${
                value ? "left-[23px]" : "left-[3px]"
              }`}
            />
          </button>
        </div>
      );
    }

    // String and number inputs
    const inputType =
      typeof value === "number"
        ? "number"
        : ["time", "start", "end", "targetTime"].includes(key)
          ? "time"
          : key.toLowerCase().includes("email")
            ? "email"
            : "text";

    const isLongText = key === "message";

    return (
      <div
        key={path.join(".")}
        className="min-w-0"
      >
        <label
          htmlFor={`${setting.key}-${path.join("-")}`}
          className="mb-2 block text-xs font-bold text-[#57675b]"
        >
          {label}
        </label>

        {isLongText ? (
          <textarea
            id={`${setting.key}-${path.join("-")}`}
            value={value}
            rows={3}
            onChange={(e) =>
              updateSettingValue(setting.key, path, e.target.value)
            }
            className="w-full resize-y rounded-lg border border-[#e1e7df] bg-white p-3 text-sm text-[#2b4835] outline-none transition focus:border-[#508466] focus:ring-2 focus:ring-[#20543f]/10"
          />
        ) : (
          <input
            id={`${setting.key}-${path.join("-")}`}
            type={inputType}
            min={typeof value === "number" ? 0 : undefined}
            step={typeof value === "number" ? "any" : undefined}
            value={value}
            onChange={(e) =>
              updateSettingValue(
                setting.key,
                path,
                typeof value === "number"
                  ? e.target.value === ""
                    ? 0
                    : Number(e.target.value)
                  : e.target.value
              )
            }
            className="h-10 w-full rounded-lg border border-[#e1e7df] bg-white px-3 text-sm text-[#2b4835] outline-none transition focus:border-[#508466] focus:ring-2 focus:ring-[#20543f]/10"
          />
        )}
      </div>
    );
  };

  // Initial loading
  if (loading) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3 bg-[#fcfaf4]">
        <Loader2 size={34} className="animate-spin text-[#20543f]" />
        <p className="text-sm font-medium text-[#78847b]">
          Loading platform settings...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf4] p-4 text-[#263b2e] sm:p-6 lg:p-7">
      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2 text-xs text-[#89948b]">
            <span>Dashboard</span>
            <ChevronRight size={14} />
            <span className="font-semibold text-[#20543f]">
              Settings
            </span>
          </div>

          <h1 className="!text-3xl font-extrabold tracking-tight text-left !text-[#174a32] sm:text-3xl">
            Platform Settings
          </h1>

          <p className="mt-2 text-sm text-[#78847b]">
            Manage Aarogita's platform configuration and business policies.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setConfirmAction({ type: "reset" })
            }
            disabled={resetting || saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e1e6df] bg-white px-4 py-2.5 text-xs font-bold text-[#536258] transition hover:bg-[#f2f5ef] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resetting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <RotateCcw size={16} />
            )}
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={saveAllSettings}
            disabled={saving || changedKeys.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20543f] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#17432f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {saving ? "Saving..." : `Save All (${changedKeys.length})`}
          </button>
        </div>
      </div>

      {/* Alert */}
      {message && (
        <div
          role="alert"
          className={`mb-5 flex items-center gap-3 rounded-xl border p-4 text-sm ${
            message.type === "success"
              ? "border-[#c9e4d0] bg-[#eaf5ed] text-[#25643c]"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 size={19} className="shrink-0" />
          ) : (
            <AlertCircle size={19} className="shrink-0" />
          )}

          <span className="flex-1">{message.text}</span>

          <button
            type="button"
            onClick={() => setMessage(null)}
            className="rounded-md p-1 hover:bg-black/5"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Overview Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex items-center gap-4 rounded-xl border border-[#e9ece5] bg-white p-5 shadow-sm shadow-[#1b462e]/[0.02]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e9f4eb] text-[#236443]">
            <SettingsIcon size={23} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#879188]">
              Total Configurations
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#204b34]">
              {settings.length}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-[#e9ece5] bg-white p-5 shadow-sm shadow-[#1b462e]/[0.02]">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff5dc] text-[#a77922]">
            <SlidersHorizontal size={23} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#879188]">
              Pending Changes
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#204b34]">
              {changedKeys.length}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-[#e9ece5] bg-white p-5 shadow-sm shadow-[#1b462e]/[0.02] sm:col-span-2 xl:col-span-1">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf2fa] text-[#47729b]">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#879188]">
              Configuration Groups
            </p>
            <h3 className="mt-1 text-2xl font-extrabold text-[#204b34]">
              {CATEGORY_CONFIG.length}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Settings Layout */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="rounded-xl border border-[#e9ece5] bg-white p-3 shadow-sm lg:sticky lg:top-5">
          <p className="px-3 pb-3 pt-2 text-[10px] font-extrabold tracking-[1.2px] text-[#9aa39a]">
            CONFIGURATION
          </p>

          <div className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {CATEGORY_CONFIG.map((category) => {
              const Icon = category.icon;
              const active = activeCategory === category.id;

              return (
                <button
                  type="button"
                  key={category.id}
                  onClick={() => {
                    setActiveCategory(category.id);
                    setSearch("");
                  }}
                  className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold transition lg:w-full ${
                    active
                      ? "bg-[#eaf3eb] text-[#20543f]"
                      : "text-[#66746a] hover:bg-[#f5f7f2] hover:text-[#20543f]"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />
                  <span>{category.title}</span>
                  <ChevronRight
                    size={15}
                    className={`ml-auto hidden lg:block ${
                      active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-5 hidden rounded-lg bg-[#f5f8f3] p-3 lg:block">
            <div className="flex items-center gap-2 text-xs font-bold text-[#20543f]">
              <ShieldCheck size={18} />
              Admin Access
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-[#849087]">
              Changes made here affect the platform's global business configuration.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0">
          {/* Category Header */}
          <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf3eb] text-[#20543f]">
                <ActiveIcon size={24} />
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-left !text-[#204b34]">
                  {activeConfig?.title}
                </h2>
                <p className="mt-1 text-xs !text-[#89938a]">
                  {activeConfig?.description}
                </p>
              </div>
            </div>

            <div className="flex h-10 w-full items-center gap-2 rounded-lg border border-[#e4e9e2] bg-white px-3 sm:max-w-[230px]">
              <Search size={17} className="shrink-0 text-[#849087]" />
              <input
                type="text"
                placeholder="Search settings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 bg-transparent text-xs text-[#304536] outline-none placeholder:text-[#a0aaa1]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-[#849087] hover:text-[#20543f]"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {/* Settings Cards */}
          {visibleSettings.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#dfe6dc] bg-white text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f0f5ee] text-[#65836b]">
                <Wrench size={25} />
              </div>
              <h3 className="mt-4 text-sm font-bold !text-[#31543c]">
                No settings found
              </h3>
              <p className="mt-1 text-xs text-[#849087]">
                Try another search or select a different category.
              </p>
            </div>
          ) : (
            visibleSettings.map((setting) => {
              const dirty = isDirty(setting.key);

              const isDefault =
                String(setting.id).startsWith("default-") ||
                setting.id === "default";

              return (
                <section
                  key={setting.key}
                  className="mb-4 overflow-hidden rounded-xl border border-[#e8ece5] bg-white shadow-sm shadow-[#1b462e]/[0.02]"
                >
                  {/* Card Header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-[#f0f2ed] p-4 sm:flex-row sm:items-start sm:p-5">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-[#264c36]">
                          {setting.key
                            .replace(/_/g, " ")
                            .toLowerCase()
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </h3>

                        {dirty && (
                          <span className="rounded-full bg-[#fff4dc] px-2 py-1 text-[9px] font-extrabold text-[#a87520]">
                            Unsaved
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 text-xs text-[#8b968d]">
                        {setting.description ||
                          "Configure this platform setting."}
                      </p>

                      <span className="mt-2 inline-block text-[9px] text-left font-bold tracking-wider text-[#9aa49b]">
                        KEY: {setting.key}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveSetting(setting)}
                        disabled={!dirty || savingKey === setting.key || saving}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#20543f] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#17432f] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {savingKey === setting.key ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Save
                      </button>

                      {!isDefault && (
                        <button
                          type="button"
                          title="Delete custom setting"
                          disabled={deletingKey === setting.key}
                          onClick={() =>
                            setConfirmAction({
                              type: "delete",
                              key: setting.key,
                            })
                          }
                          className="flex h-9 w-9 text-left items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          {deletingKey === setting.key ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-left">
                      {renderField(setting, setting.value, [])}
                    </div>

                    <div className="mt-5 border-t border-[#edf0e9] pt-4">
                      <label className="mb-2 block text-xs font-bold text-left !text-[#57675b]">
                        Setting Description
                      </label>

                      <input
                        type="text"
                        value={setting.description || ""}
                        onChange={(e) =>
                          updateDescription(setting.key, e.target.value)
                        }
                        placeholder="Enter setting description"
                        className="h-10 w-full rounded-lg border border-[#e1e7df] bg-white px-3 text-xs text-[#2b4835] outline-none transition focus:border-[#508466] focus:ring-2 focus:ring-[#20543f]/10"
                      />
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex flex-col justify-between gap-2 border-t border-[#f0f2ed] bg-[#fbfcf9] px-4 py-3 text-[10px] text-[#929b93] sm:flex-row sm:items-center sm:px-5">
                    <span className="flex items-center gap-1.5">
                      <Clock size={13} />
                      Last updated:{" "}
                      {setting.updatedAt
                        ? new Date(setting.updatedAt).toLocaleString()
                        : "Default configuration"}
                    </span>

                    <span
                      className={
                        dirty
                          ? "font-bold text-[#b17a24]"
                          : "font-medium text-[#43805a]"
                      }
                    >
                      {dirty ? "Changes not saved" : "Configuration synced"}
                    </span>
                  </div>
                </section>
              );
            })
          )}

          {/* Bottom Actions */}
          <div className="flex flex-col-reverse justify-end gap-2 py-4 sm:flex-row">
            <button
              type="button"
              onClick={discardChanges}
              disabled={changedKeys.length === 0 || saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#e1e6df] bg-white px-4 py-2.5 text-xs font-bold text-[#536258] transition hover:bg-[#f2f5ef] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RefreshCcw size={16} />
              Discard Changes
            </button>

            <button
              type="button"
              onClick={saveAllSettings}
              disabled={saving || changedKeys.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#20543f] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#17432f] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {saving ? "Saving..." : "Save All Changes"}
            </button>
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#16271c]/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setConfirmAction(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-modal-title"
            className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#fff3e5] text-[#b46e2a]">
              {confirmAction.type === "reset" ? (
                <RotateCcw size={25} />
              ) : (
                <Trash2 size={25} />
              )}
            </div>

            <h3
              id="settings-modal-title"
              className="text-center text-lg font-extrabold text-[#234b33]"
            >
              {confirmAction.type === "reset"
                ? "Reset All Settings?"
                : "Delete Custom Setting?"}
            </h3>

            <p className="mt-3 text-center text-xs leading-6 text-[#849087]">
              {confirmAction.type === "reset"
                ? "All seven standard settings will be restored to their official defaults. Custom settings will not be deleted."
                : `Are you sure you want to permanently delete "${confirmAction.key}"? This action cannot be undone.`}
            </p>

            <div className="mt-6 flex flex-col-reverse justify-center gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-lg border border-[#e2e7df] bg-white px-5 py-2.5 text-xs font-bold text-[#59685d] transition hover:bg-[#f5f7f3]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() =>
                  confirmAction.type === "reset"
                    ? resetDefaults()
                    : deleteSetting(confirmAction.key)
                }
                disabled={resetting || Boolean(deletingKey)}
                className="rounded-lg bg-[#20543f] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#17432f] disabled:opacity-50"
              >
                {confirmAction.type === "reset"
                  ? resetting
                    ? "Resetting..."
                    : "Yes, Reset Defaults"
                  : deletingKey
                    ? "Deleting..."
                    : "Delete Setting"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
