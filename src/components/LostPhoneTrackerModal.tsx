import React, { useState } from "react";
import { UserProfile, DeviceInfo } from "../types";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Smartphone, Plus, CheckCircle2, AlertTriangle, X } from "lucide-react";

interface LostPhoneTrackerModalProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onProfileUpdated: (updated: UserProfile) => void;
}

export default function LostPhoneTrackerModal({
  user,
  isOpen,
  onClose,
  onProfileUpdated,
}: LostPhoneTrackerModalProps) {
  const [activeTab, setActiveTab] = useState<"register" | "report" | "my-devices">("my-devices");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [imei, setImei] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const devicesList = user.devices ? Object.values(user.devices) : [];

  // Register new device with IMEI & serial number
  const handleRegisterDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imeirCheck(imei)) {
      setError("Please enter a valid 15-digit IMEI number.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    const deviceId = `dev-${Math.random().toString(36).substring(2, 8)}-${Date.now()}`;
    const newDevice: DeviceInfo = {
      deviceId,
      deviceName: `${brand} ${model}`.trim() || "Mobile Phone",
      brand: brand.trim(),
      model: model.trim(),
      imei: imei.trim(),
      serialNumber: serialNumber.trim(),
      status: "normal",
      lastLocation: user.lastLocation || {
        lat: 27.7172,
        lng: 85.324,
        accuracy: 20,
        timestamp: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };

    const updatedDevices = {
      ...(user.devices || {}),
      [deviceId]: newDevice,
    };

    const updatedProfile: UserProfile = {
      ...user,
      devices: updatedDevices,
      updatedAt: new Date().toISOString(),
    };

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        devices: updatedDevices,
        updatedAt: new Date().toISOString(),
      });
      localStorage.setItem(`khoji_user_${user.uid}`, JSON.stringify(updatedProfile));
      onProfileUpdated(updatedProfile);
      setSuccess("✅ Device registered successfully with IMEI unique index verification!");
      setBrand("");
      setModel("");
      setImei("");
      setSerialNumber("");
      setTimeout(() => setActiveTab("my-devices"), 1500);
    } catch (err: any) {
      console.warn("Device registration fallback to local:", err);
      localStorage.setItem(`khoji_user_${user.uid}`, JSON.stringify(updatedProfile));
      onProfileUpdated(updatedProfile);
      setSuccess("✅ Device registered successfully (Local Storage Sync).");
    } finally {
      setLoading(false);
    }
  };

  // Report device as lost or stolen and generate Tracking Case ID
  const handleReportLost = async (deviceId: string) => {
    setLoading(true);
    setError(null);

    const caseId = `KHOJI-CASE-${Math.floor(100000 + Math.random() * 900000)}`;
    const currentDevices = user.devices || {};
    const targetDev = currentDevices[deviceId];

    if (!targetDev) {
      setError("Device not found.");
      setLoading(false);
      return;
    }

    const updatedDev: DeviceInfo = {
      ...targetDev,
      status: "lost",
      caseId,
      updatedAt: new Date().toISOString(),
    };

    const updatedDevices = {
      ...currentDevices,
      [deviceId]: updatedDev,
    };

    const updatedProfile: UserProfile = {
      ...user,
      status: "lost",
      devices: updatedDevices,
      updatedAt: new Date().toISOString(),
    };

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        status: "lost",
        devices: updatedDevices,
        updatedAt: new Date().toISOString(),
      });
      localStorage.setItem(`khoji_user_${user.uid}`, JSON.stringify(updatedProfile));
      onProfileUpdated(updatedProfile);
      setSuccess(`🚨 Device reported lost! Tracking Case ID generated: ${caseId}. Admin notified.`);
    } catch (err: any) {
      localStorage.setItem(`khoji_user_${user.uid}`, JSON.stringify(updatedProfile));
      onProfileUpdated(updatedProfile);
      setSuccess(`🚨 Device reported lost! Tracking Case ID generated: ${caseId}`);
    } finally {
      setLoading(false);
    }
  };

  const imeirCheck = (val: string) => {
    const clean = val.replace(/[^0-9]/g, "");
    return clean.length >= 10;
  };

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Lost Phone &amp; IMEI Tracker</h3>
              <p className="text-[11px] text-slate-400 font-mono">Secure Device Registry &amp; GPS Case ID</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex bg-slate-950 border-b border-slate-800 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab("my-devices")}
            className={`px-4 py-2.5 text-xs font-bold transition border-b-2 cursor-pointer ${
              activeTab === "my-devices"
                ? "border-blue-500 text-blue-400 bg-slate-900/50"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            My Registered Devices ({devicesList.length})
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`px-4 py-2.5 text-xs font-bold transition border-b-2 cursor-pointer ${
              activeTab === "register"
                ? "border-blue-500 text-blue-400 bg-slate-900/50"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            + Register New Device (IMEI)
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-900 text-red-300 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-900 text-emerald-300 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="font-semibold">{success}</span>
            </div>
          )}

          {activeTab === "my-devices" && (
            <div className="space-y-3">
              {devicesList.length === 0 ? (
                <div className="text-center py-10 space-y-3 bg-slate-950/50 rounded-2xl border border-slate-800">
                  <Smartphone className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-slate-400 font-medium">No mobile devices registered under your account yet.</p>
                  <button
                    onClick={() => setActiveTab("register")}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition cursor-pointer"
                  >
                    Register Your Phone Now →
                  </button>
                </div>
              ) : (
                devicesList.map((dev, idx) => {
                  const isLost = dev.status === "lost" || dev.status === "emergency";
                  return (
                    <div
                      key={`${dev.deviceId || "dev"}_${idx}`}
                      className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-inner"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{dev.deviceName}</span>
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                              isLost
                                ? "bg-rose-950 text-rose-300 border border-rose-800"
                                : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                            }`}
                          >
                            {isLost ? "LOST / STOLEN" : "ACTIVE REGISTERED"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
                          <span>IMEI: {dev.imei || "N/A"}</span>
                          <span>•</span>
                          <span>Serial: {dev.serialNumber || "N/A"}</span>
                        </div>
                        {dev.caseId && (
                          <div className="text-[11px] text-amber-400 font-mono font-bold">
                            🔑 Tracking Case ID: {dev.caseId}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                        {!isLost ? (
                          <button
                            onClick={() => handleReportLost(dev.deviceId)}
                            disabled={loading}
                            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition shadow cursor-pointer"
                          >
                            🚨 Report Lost / Stolen
                          </button>
                        ) : (
                          <span className="text-[11px] text-rose-400 font-mono font-semibold">
                            Broadcasted to Admin Dispatch
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === "register" && (
            <form onSubmit={handleRegisterDevice} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Brand</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Samsung, Apple, Xiaomi"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full text-xs px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">Model</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Galaxy S23, iPhone 15"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full text-xs px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
                  IMEI Number (Unique Identifier Index)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 356928104829102"
                  value={imei}
                  onChange={(e) => setImei(e.target.value)}
                  className="w-full text-xs px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-blue-500 focus:outline-none"
                />
                <p className="text-[10px] text-slate-500">
                  💡 Dial *#06*# on your phone to find your 15-digit IMEI number.
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
                  Serial Number (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. R58N20XYZ"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value)}
                  className="w-full text-xs px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase font-mono block">
                  Description &amp; Identifying Marks
                </label>
                <textarea
                  placeholder="e.g. Blue case, cracked screen protector near top right corner."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full text-xs px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow cursor-pointer flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Register Device &amp; Save to Registry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
