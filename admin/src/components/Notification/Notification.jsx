import React, { useState } from "react";
import {
  Send,
  Bell,
  Users,
  UserRound,
  Mail,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Info,
} from "lucide-react";

import { sendAdminNotification } from "../../services/notificationService";

const channelOptions = [
  {
    value: "IN_APP",
    label: "In-App",
    description: "Show inside customer app",
    icon: Bell,
  },
  {
    value: "EMAIL",
    label: "Email",
    description: "Send through email",
    icon: Mail,
  },
  {
    value: "SMS",
    label: "SMS",
    description: "Send as text message",
    icon: Smartphone,
  },
];

const AdminSendNotification = () => {
  const [sendToAll, setSendToAll] = useState(true);
  const [userId, setUserId] = useState("");
  const [channels, setChannels] = useState(["IN_APP"]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [actionUrl, setActionUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const toggleChannel = (channel) => {
    setChannels((previous) =>
      previous.includes(channel)
        ? previous.filter((item) => item !== channel)
        : [...previous, channel]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);

    if (!sendToAll && !userId.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter the customer User ID.",
      });
      return;
    }

    if (channels.length === 0) {
      setFeedback({
        type: "error",
        message: "Please select at least one notification channel.",
      });
      return;
    }

    const payload = {
      ...(sendToAll ? { sendToAll: true } : { userId: userId.trim() }),
      channels,
      title: title.trim(),
      body: message.trim(),
      ...(actionUrl.trim()
        ? {
            data: {
              type: "GENERAL",
              actionUrl: actionUrl.trim(),
            },
          }
        : {
            data: {
              type: "GENERAL",
            },
          }),
    };

    try {
      setLoading(true);

      const result = await sendAdminNotification(payload);

      setFeedback({
        type: "success",
        message:
          result?.message || "Notification dispatched successfully!",
      });

      setTitle("");
      setMessage("");
      setActionUrl("");
      setUserId("");
      setChannels(["IN_APP"]);
      setSendToAll(true);
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Unable to send notification. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfaf4] p-1 sm:p-2 lg:p-4">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="!mb-1 flex items-center gap-1 text-sm font-semibold text-[#63816b]">
              <Bell size={16} />
              <span>COMMUNICATION CENTER</span>
            </div>

            <h1 className="!text-3xl text-left !mb-2 font-bold !text-[#1b462e] ">
              Send Notification
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Send important updates, offers and announcements to your customers.
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f0e8] text-[#2e6445]">
            <Send size={23} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* Main Form */}
          <div className="lg:col-span-2">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#e8e8dc] bg-white p-5 shadow-sm sm:p-7"
            >
              {/* Audience */}
              <div className="mb-7">
                <h2 className="mb-4 text-lg font-bold text-left !text-[#1b462e]">
                  01. Select Audience
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setSendToAll(true)}
                    className={`rounded-xl border p-4 text-left transition ${
                      sendToAll
                        ? "border-[#2e6445] bg-[#edf4ed]"
                        : "border-gray-200 hover:border-[#9ab39e]"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <Users className="text-[#2e6445]" size={23} />
                      <span
                        className={`h-4 w-4 rounded-full border-2 ${
                          sendToAll
                            ? "border-[#2e6445] bg-[#2e6445]"
                            : "border-gray-300"
                        }`}
                      />
                    </div>
                    <p className="font-semibold text-[#1b462e]">
                      All Customers
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Send to all active customers
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSendToAll(false)}
                    className={`rounded-xl border p-4 text-left transition ${
                      !sendToAll
                        ? "border-[#2e6445] bg-[#edf4ed]"
                        : "border-gray-200 hover:border-[#9ab39e]"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <UserRound className="text-[#2e6445]" size={23} />
                      <span
                        className={`h-4 w-4 rounded-full border-2 ${
                          !sendToAll
                            ? "border-[#2e6445] bg-[#2e6445]"
                            : "border-gray-300"
                        }`}
                      />
                    </div>
                    <p className="font-semibold text-[#1b462e]">
                      Specific Customer
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Send to one customer
                    </p>
                  </button>
                </div>

                {!sendToAll && (
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Customer User ID (UUID)
                    </label>
                    <input
                      type="text"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      placeholder="Enter customer UUID"
                      required
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#2e6445] focus:ring-2 focus:ring-[#2e6445]/10"
                    />
                  </div>
                )}
              </div>

              <div className="mb-7 border-t border-gray-100 pt-6">
                <h2 className="mb-4 text-lg font-bold text-left !text-[#1b462e]">
                  02. Notification Channels
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {channelOptions.map((channel) => {
                    const Icon = channel.icon;
                    const selected = channels.includes(channel.value);

                    return (
                      <button
                        key={channel.value}
                        type="button"
                        onClick={() => toggleChannel(channel.value)}
                        className={`rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-[#2e6445] bg-[#edf4ed]"
                            : "border-gray-200 hover:border-[#9ab39e]"
                        }`}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <Icon size={21} className="text-[#2e6445]" />
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border ${
                              selected
                                ? "border-[#2e6445] bg-[#2e6445] text-white"
                                : "border-gray-300"
                            }`}
                          >
                            {selected && <CheckCircle2 size={14} />}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-[#1b462e]">
                          {channel.label}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {channel.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex gap-2 rounded-lg bg-[#fff8df] p-3 text-xs text-[#80651b]">
                  <Info size={16} className="shrink-0" />
                  <p>
                    PUSH notifications are not included because the backend
                    push provider is not configured yet.
                  </p>
                </div>
              </div>

              {/* Message */}
              <div className="mb-7 border-t border-gray-100 pt-6">
                <h2 className="mb-4 text-lg font-bold text-left !text-[#1b462e]">
                  03. Notification Content
                </h2>

                <div className="mb-4 text-left">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Notification Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Special Offer for You!"
                    maxLength={120}
                    minLength={3}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-[#2e6445]/10"
                  />
                  <p className="mt-1 text-right text-xs text-gray-400">
                    {title.length}/120
                  </p>
                </div>

                <div className="mb-4 text-left">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your notification message here..."
                    rows={5}
                    maxLength={1000}
                    minLength={3}
                    required
                    className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-[#2e6445]/10"
                  />
                  <p className="mt-1 text-right text-xs text-gray-400">
                    {message.length}/1000
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700 text-left">
                    Action URL <span className="font-normal text-gray-400">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={actionUrl}
                    onChange={(e) => setActionUrl(e.target.value)}
                    placeholder="/offers"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#2e6445] focus:ring-2 focus:ring-[#2e6445]/10"
                  />
                </div>
              </div>

              {/* Feedback */}
              {feedback && (
                <div
                  className={`mb-5 flex items-start gap-3 rounded-xl p-4 text-sm ${
                    feedback.type === "success"
                      ? "bg-green-50 text-green-800"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 size={19} className="shrink-0" />
                  ) : (
                    <AlertCircle size={19} className="shrink-0" />
                  )}
                  <p>{feedback.message}</p>
                </div>
              )}

              {/* Submit */}
              <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-gray-400">
                  Please review your message before sending.
                </p>

                <button
                  type="submit"
                  disabled={loading || channels.length === 0}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#2e6445] px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-[#1b462e] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      Send Notification
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Preview */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 rounded-2xl border border-[#e8e8dc] bg-white p-5 shadow-sm">
              <h2 className="mb-5 text-lg font-bold text-left !text-[#1b462e]">
                Live Preview
              </h2>

              <div className="rounded-2xl bg-[#f3f5ef] p-4">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2e6445] text-white">
                    <Bell size={20} />
                  </div>
                  <div>
                    <p className="font-bold text-[#1b462e]">Aarogita</p>
                    <p className="text-xs text-gray-500">Notification</p>
                  </div>
                </div>

                <div className="rounded-xl bg-white p-4 shadow-sm">
                  <p className="break-words font-bold text-[#1b462e]">
                    {title || "Your notification title"}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                    {message || "Your notification message will appear here."}
                  </p>
                  {actionUrl && (
                    <p className="mt-3 break-all text-sm font-semibold text-[#2e6445]">
                      {actionUrl}
                    </p>
                  )}
                  <p className="mt-4 text-xs text-gray-400">Just now</p>
                </div>
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Audience</span>
                  <span className="font-semibold text-[#1b462e]">
                    {sendToAll ? "All active users" : "One customer"}
                  </span>
                </div>

                <div className="flex justify-between gap-3">
                  <span className="text-gray-500">Channels selected</span>
                  <span className="font-semibold text-[#1b462e]">
                    {channels.length}
                  </span>
                </div>

                <div className="border-t border-gray-100 pt-3">
                  <p className="mb-2 text-gray-500">Selected channels</p>
                  <div className="flex flex-wrap gap-2">
                    {channels.length ? (
                      channels.map((channel) => (
                        <span
                          key={channel}
                          className="rounded-full bg-[#edf4ed] px-3 py-1 text-xs font-semibold text-[#2e6445]"
                        >
                          {channel}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-red-500">
                        No channel selected
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminSendNotification;
 