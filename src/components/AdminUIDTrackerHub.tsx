import React, { useState } from "react";
import { UserProfile, DeviceInfo, EmergencyAlert } from "../types";
import {
  Users,
  Search,
  Copy,
  CheckCircle2,
  Crosshair,
  Smartphone,
  Phone,
  Mail,
  MapPin,
  Shield,
  Layers,
  Radio,
  ExternalLink,
} from "lucide-react";

interface AdminUIDTrackerHubProps {
  users: UserProfile[];
  emergencies: EmergencyAlert[];
  onTrackOnRadar: (user: UserProfile) => void;
  onTrackInLostTerminal: (user: UserProfile) => void;
}

export default function AdminUIDTrackerHub({
  users,
  emergencies,
  onTrackOnRadar,
  onTrackInLostTerminal,
}: AdminUIDTrackerHubProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedUid, setCopiedUid] = useState<string | null>(null);
  const [copiedToast, setCopiedToast] = useState<string | null>(null);
  const [viewLayout, setViewLayout] = useState<"cards" | "table">("cards");

  const handleCopy = (uid: string, name: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(uid);
    setCopiedToast(`Copied UID for ${name}: ${uid}`);
    setTimeout(() => {
      setCopiedUid(null);
      setCopiedToast(null);
    }, 2500);
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      u.uid.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.phone.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.address && u.address.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12" id="admin-uid-tracker-hub">
      {/* Toast Notification */}
      {copiedToast && (
        <div className="fixed top-20 right-6 z-50 bg-indigo-600 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl border border-indigo-400 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{copiedToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-900/80 text-indigo-300 rounded-full text-xs font-bold border border-indigo-700/80">
            <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Database User ID (UID) Registry &amp; Copy Console</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">Citizen UIDs &amp; Fast-Track Portal</h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Directly view and copy the official database User ID (UID) for any registered citizen without having to open the Firebase backend console. Copy UIDs instantly or jump straight to radar and lost phone tracking.
          </p>
        </div>

        {/* Quick Stats Summary */}
        <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-3 rounded-2xl border border-slate-800">
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Total Registered UIDs</div>
            <div className="text-lg font-black text-indigo-400 font-mono">{users.length}</div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Filtered Results</div>
            <div className="text-lg font-black text-emerald-400 font-mono">{filteredUsers.length}</div>
          </div>
        </div>
      </div>

      {/* Search and Layout Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by User ID (UID), citizen name, phone number, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-xs text-slate-400 hover:text-white font-bold"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => setViewLayout("cards")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
              viewLayout === "cards"
                ? "bg-indigo-600 text-white border-indigo-500 shadow-sm"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"
            }`}
          >
            Detailed Cards
          </button>
          <button
            onClick={() => setViewLayout("table")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border cursor-pointer ${
              viewLayout === "table"
                ? "bg-indigo-600 text-white border-indigo-500 shadow-sm"
                : "bg-slate-800 text-slate-300 border-slate-700 hover:text-white"
            }`}
          >
            Compact Table
          </button>
        </div>
      </div>

      {/* Cards View */}
      {viewLayout === "cards" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-slate-900 border border-slate-800 rounded-3xl space-y-2 text-slate-400 text-xs">
              <Users className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="font-bold text-sm">No citizens found matching "{searchQuery}"</p>
              <p className="text-slate-500">Check spelling or clear search filters to view all user UIDs.</p>
            </div>
          ) : (
            filteredUsers.map((user, idx) => {
              const isCopied = copiedUid === user.uid;
              const deviceCount = user.devices ? Object.keys(user.devices).length : 0;
              const hasAlert = emergencies.some((e) => e.userId === user.uid && e.status === "active");

              return (
                <div
                  key={`${user.uid}_${idx}`}
                  className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-lg hover:border-slate-700 transition flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* User Profile Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-black text-sm flex items-center justify-center flex-shrink-0 shadow-sm">
                          {user.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <h4 
                            onClick={() => onTrackOnRadar(user)}
                            className="text-sm font-black text-white truncate hover:text-indigo-400 cursor-pointer transition"
                            title="Click to view user's current location on radar map"
                          >
                            {user.fullName}
                          </h4>
                          <span className="text-[11px] text-slate-400 font-mono block truncate">
                            {user.email}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded font-mono flex-shrink-0 ${
                          hasAlert || user.status === "emergency"
                            ? "bg-rose-950 text-rose-300 border border-rose-800 animate-pulse"
                            : user.status === "lost"
                            ? "bg-amber-950 text-amber-300 border border-amber-800"
                            : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                        }`}
                      >
                        {hasAlert ? "SOS ACTIVE" : user.status.toUpperCase()}
                      </span>
                    </div>

                    {/* PROMINENT DATABASE USER ID (UID) COPY BOX */}
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-1.5 shadow-inner">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono uppercase font-bold">
                        <span>Database User ID (UID):</span>
                        <span className="text-[9px] text-indigo-400 font-normal">Click to Copy</span>
                      </div>

                      <div className="flex items-center justify-between gap-2 bg-slate-900/90 px-2.5 py-2 rounded-xl border border-slate-800/80">
                        <span className="font-mono text-xs font-bold text-indigo-300 tracking-tight truncate select-all">
                          {user.uid}
                        </span>
                        <button
                          onClick={() => handleCopy(user.uid, user.fullName)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition flex items-center gap-1.5 cursor-pointer shadow flex-shrink-0 ${
                            isCopied
                              ? "bg-emerald-600 text-white shadow-emerald-600/30"
                              : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
                          }`}
                          title="Copy UID to clipboard"
                        >
                          {isCopied ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>COPIED!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>COPY UID</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Quick Metadata */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 font-mono">
                      <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/60 truncate">
                        <span className="text-[9px] text-slate-500 uppercase block">Phone</span>
                        <span className="text-white font-bold">{user.phone}</span>
                      </div>
                      <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-800/60 truncate">
                        <span className="text-[9px] text-slate-500 uppercase block">Devices</span>
                        <span className="text-white font-bold">{deviceCount} Registered</span>
                      </div>
                    </div>
                  </div>

                  {/* Fast Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => onTrackOnRadar(user)}
                      className="py-2.5 px-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      title="Plot and follow user on master radar map"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Track on Radar</span>
                    </button>

                    <button
                      onClick={() => onTrackInLostTerminal(user)}
                      className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-bold rounded-xl transition border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Inspect devices and IMEI in Lost Phone Tracker"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Lost Terminal</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Compact Table View */
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-3.5">#</th>
                  <th className="p-3.5">Citizen Name</th>
                  <th className="p-3.5">Direct Database UID</th>
                  <th className="p-3.5">Copy Action</th>
                  <th className="p-3.5">Phone &amp; Email</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Quick Tracking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-500">
                      No matching user UIDs found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user, idx) => {
                    const isCopied = copiedUid === user.uid;
                    return (
                      <tr key={`${user.uid}_${idx}`} className="hover:bg-slate-800/40 transition">
                        <td className="p-3.5 font-mono text-slate-500">{idx + 1}</td>
                        <td 
                          onClick={() => onTrackOnRadar(user)}
                          className="p-3.5 font-bold text-white whitespace-nowrap hover:text-indigo-400 cursor-pointer transition"
                          title="Click to view user's current location on radar map"
                        >
                          {user.fullName}
                        </td>
                        <td className="p-3.5 font-mono text-xs text-indigo-400 select-all font-bold">
                          {user.uid}
                        </td>
                        <td className="p-3.5">
                          <button
                            onClick={() => handleCopy(user.uid, user.fullName)}
                            className={`px-3 py-1 rounded-lg font-mono text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                              isCopied
                                ? "bg-emerald-600 text-white shadow-emerald-600/30"
                                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm"
                            }`}
                          >
                            {isCopied ? "COPIED" : "COPY"}
                          </button>
                        </td>
                        <td className="p-3.5 font-mono text-slate-400">
                          <div>{user.phone}</div>
                          <div className="text-[10px] text-slate-500">{user.email}</div>
                        </td>
                        <td className="p-3.5">
                          <span
                            className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                              user.status === "emergency"
                                ? "bg-rose-950 text-rose-300 border border-rose-800"
                                : user.status === "lost"
                                ? "bg-amber-950 text-amber-300 border border-amber-800"
                                : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                            }`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => onTrackOnRadar(user)}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition cursor-pointer"
                              title="Plot on Radar"
                            >
                              Radar
                            </button>
                            <button
                              onClick={() => onTrackInLostTerminal(user)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs font-bold rounded-lg border border-slate-700 transition cursor-pointer"
                              title="Open in Lost Terminal"
                            >
                              IMEI
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
