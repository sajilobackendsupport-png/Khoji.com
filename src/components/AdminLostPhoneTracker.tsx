import React, { useState, useMemo, useRef, useEffect } from "react";
import { UserProfile, EmergencyAlert, DeviceInfo, UserLocation } from "../types";
import {
  Search,
  Smartphone,
  ShieldAlert,
  MapPin,
  Radio,
  CheckCircle2,
  Clock,
  RefreshCw,
  User,
  Phone,
  AlertTriangle,
  Play,
  Pause,
  Compass,
  Activity,
  Navigation,
  Gauge,
} from "lucide-react";
import TrackingMap from "./TrackingMap";
import {
  LiveDeviceMotionSimulator,
  REALISTIC_NEPAL_ROUTES,
  MotionTransportMode,
} from "../utils/motionBroadcaster";

interface AdminLostPhoneTrackerProps {
  users: UserProfile[];
  emergencies: EmergencyAlert[];
  onResolveEmergency: (alert: EmergencyAlert) => void;
}

export default function AdminLostPhoneTracker({
  users,
  emergencies,
  onResolveEmergency,
}: AdminLostPhoneTrackerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTarget, setSelectedTarget] = useState<{
    uid: string;
    deviceId: string;
  } | null>(null);
  const [isSimulatingMove, setIsSimulatingMove] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState("ringroad");
  const [selectedMode, setSelectedMode] = useState<MotionTransportMode>("vehicle");
  const motionSimRef = useRef<LiveDeviceMotionSimulator | null>(null);

  // Compute selectedDeviceEntry dynamically from latest users stream
  const selectedDeviceEntry = useMemo(() => {
    if (!selectedTarget) return null;
    const u = users.find((usr) => usr.uid === selectedTarget.uid);
    if (!u || !u.devices) return null;
    const dev = u.devices[selectedTarget.deviceId];
    if (!dev) return null;
    return { user: u, device: dev };
  }, [users, selectedTarget]);

  // Clean up any running motion simulator on unmount or target shift
  useEffect(() => {
    return () => {
      if (motionSimRef.current) {
        motionSimRef.current.stop();
        motionSimRef.current = null;
      }
    };
  }, [selectedTarget?.deviceId]);

  const handleToggleMotionSimulation = () => {
    if (!selectedDeviceEntry) return;

    if (isSimulatingMove) {
      if (motionSimRef.current) {
        motionSimRef.current.stop();
        motionSimRef.current = null;
      }
      setIsSimulatingMove(false);
    } else {
      const sim = new LiveDeviceMotionSimulator(
        selectedDeviceEntry.user.uid,
        (loc: UserLocation) => {
          // Handled via Firestore snapshot stream update
        },
        selectedDeviceEntry.device.deviceId,
        selectedRoute,
        selectedMode
      );
      motionSimRef.current = sim;
      sim.start();
      setIsSimulatingMove(true);
    }
  };

  // Collect all registered devices across all users with guaranteed unique keys
  const allRegisteredDevices: { user: UserProfile; device: DeviceInfo; uniqueKey: string }[] = [];
  users.forEach((u, uIdx) => {
    if (u.devices) {
      Object.entries(u.devices).forEach(([devKey, dev], dIdx) => {
        allRegisteredDevices.push({
          user: u,
          device: dev,
          uniqueKey: `${u.uid}_${dev.deviceId || devKey}_${uIdx}_${dIdx}`,
        });
      });
    }
  });

  // Filter devices based on search query (User ID, Name, Phone, IMEI, Brand, Model, or Case ID)
  const filteredDevices = allRegisteredDevices.filter(({ user, device }) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      user.uid.toLowerCase().includes(q) ||
      user.fullName.toLowerCase().includes(q) ||
      user.phone.toLowerCase().includes(q) ||
      (device.imei && device.imei.toLowerCase().includes(q)) ||
      (device.caseId && device.caseId.toLowerCase().includes(q)) ||
      device.deviceName.toLowerCase().includes(q) ||
      (device.brand && device.brand.toLowerCase().includes(q)) ||
      (device.model && device.model.toLowerCase().includes(q))
    );
  });

  // Also check active lost emergencies
  const lostEmergencies = emergencies.filter(
    (e) => e.type === "lost" || e.status === "active" || e.details?.toLowerCase().includes("lost")
  );

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto pb-12" id="admin-lost-phone-tracker">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-900/80 text-indigo-300 rounded-full text-xs font-bold border border-indigo-700/80">
            <Smartphone className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Admin Live IMEI &amp; Lost Phone Tracking Console</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">Real-Time Lost Device Intelligence</h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Search registered mobile devices by User ID, Device ID, or 15-digit IMEI number. Inspect real-time GPS coordinates, tracking case IDs, owner details, and offline status handling.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-3 rounded-2xl border border-slate-800">
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Total Registered Devices</div>
            <div className="text-lg font-black text-indigo-400 font-mono">{allRegisteredDevices.length}</div>
          </div>
          <div className="w-px h-8 bg-slate-800" />
          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Active Lost / Stolen</div>
            <div className="text-lg font-black text-rose-500 font-mono">
              {allRegisteredDevices.filter((d) => d.device.status === "lost" || d.user.status === "lost").length}
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input
          type="text"
          placeholder="Search by IMEI number, User ID, citizen name, phone, or Tracking Case ID (e.g. KHOJI-CASE-...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Device Directory List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
              Matching Devices ({filteredDevices.length})
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Secure IMEI Database</span>
          </div>

          <div className="space-y-3 max-h-[650px] overflow-y-auto pr-1">
            {filteredDevices.length === 0 ? (
              <div className="text-center py-12 bg-slate-900 border border-slate-800 rounded-2xl space-y-2 text-slate-400 text-xs">
                <Smartphone className="w-8 h-8 text-slate-600 mx-auto" />
                <p>No registered devices found matching your search query.</p>
              </div>
            ) : (
              filteredDevices.map(({ user: u, device: dev, uniqueKey }, idx) => {
                const isSelected = selectedTarget?.deviceId === dev.deviceId && selectedTarget?.uid === u.uid;
                const isLost = dev.status === "lost" || u.status === "lost";
                const isOffline =
                  !dev.updatedAt || new Date().getTime() - new Date(dev.updatedAt).getTime() > 15 * 60 * 1000;
                const devSpeed = dev.lastLocation?.speed || 0;
                const isMoving = devSpeed > 1;

                return (
                  <div
                    key={uniqueKey || `${u.uid}_${dev.deviceId}_${idx}`}
                    onClick={() => {
                      if (isSimulatingMove && motionSimRef.current) {
                        motionSimRef.current.stop();
                        motionSimRef.current = null;
                        setIsSimulatingMove(false);
                      }
                      setSelectedTarget({ uid: u.uid, deviceId: dev.deviceId });
                    }}
                    className={`p-4 rounded-2xl border transition cursor-pointer space-y-2.5 ${
                      isSelected
                        ? "bg-indigo-950/60 border-indigo-500 shadow-lg shadow-indigo-950/40"
                        : "bg-slate-900 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm">{dev.deviceName}</span>
                        <span
                          className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded font-mono ${
                            isLost
                              ? "bg-rose-950 text-rose-300 border border-rose-800"
                              : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          }`}
                        >
                          {isLost ? "Lost / Stolen" : "Active"}
                        </span>
                        {isMoving && (
                          <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded font-mono bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center gap-1 animate-pulse">
                            <Activity className="w-2.5 h-2.5" />
                            <span>Moving ({devSpeed} km/h)</span>
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                          isOffline ? "bg-amber-950 text-amber-300" : "bg-emerald-950 text-emerald-300"
                        }`}
                      >
                        {isOffline ? "Device Offline" : "Tracking Active"}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span>IMEI: <strong className="text-white">{dev.imei || "N/A"}</strong></span>
                        <span>User: <strong className="text-white">{u.fullName}</strong></span>
                      </div>
                      {dev.caseId && (
                        <div className="text-amber-400 font-bold">Case ID: {dev.caseId}</div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Detailed Live Tracking Map & Inspector */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {selectedDeviceEntry ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{selectedDeviceEntry.device.deviceName}</span>
                      <span className="text-xs font-mono text-indigo-400">({selectedDeviceEntry.device.imei})</span>
                    </h3>
                    {(selectedDeviceEntry.device.lastLocation?.speed || 0) > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-900/80 text-emerald-300 border border-emerald-700 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        DEVICE IN MOTION
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Owner: {selectedDeviceEntry.user.fullName} ({selectedDeviceEntry.user.phone}) • UID: {selectedDeviceEntry.user.uid}
                  </p>
                </div>
                <button
                  onClick={() => {
                    if (isSimulatingMove && motionSimRef.current) {
                      motionSimRef.current.stop();
                      motionSimRef.current = null;
                      setIsSimulatingMove(false);
                    }
                    setSelectedTarget(null);
                  }}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close Inspector
                </button>
              </div>

              {/* Status Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">Live Speed</div>
                  <div className="text-xs font-bold text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
                    <Gauge className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{selectedDeviceEntry.device.lastLocation?.speed || 0} km/h</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">Heading & Azimuth</div>
                  <div className="text-xs font-bold text-indigo-400 font-mono mt-0.5 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{selectedDeviceEntry.device.lastLocation?.heading || 0}°</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">Last Location Time</div>
                  <div className="text-xs font-bold text-slate-200 font-mono mt-0.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {selectedDeviceEntry.device.lastLocation?.timestamp
                        ? new Date(selectedDeviceEntry.device.lastLocation.timestamp).toLocaleTimeString()
                        : "Unknown"}
                    </span>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono uppercase">GPS Accuracy</div>
                  <div className="text-xs font-bold text-emerald-400 font-mono mt-0.5">
                    ±{selectedDeviceEntry.device.lastLocation?.accuracy || 20}m
                  </div>
                </div>
              </div>

              {/* Interactive Map View */}
              <div className="h-[360px] rounded-2xl overflow-hidden border border-slate-800 relative">
                <TrackingMap
                  users={[
                    {
                      ...selectedDeviceEntry.user,
                      lastLocation: selectedDeviceEntry.device.lastLocation,
                    },
                  ]}
                  emergencies={emergencies}
                  selectedUser={{
                    ...selectedDeviceEntry.user,
                    lastLocation: selectedDeviceEntry.device.lastLocation,
                  }}
                  currentSpeed={selectedDeviceEntry.device.lastLocation?.speed || 0}
                  currentHeading={selectedDeviceEntry.device.lastLocation?.heading || 0}
                  accuracy={selectedDeviceEntry.device.lastLocation?.accuracy || 15}
                />
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-3 flex flex-col items-center justify-center min-h-[450px]">
              <div className="w-16 h-16 rounded-3xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shadow-inner">
                <MapPin className="w-8 h-8 animate-bounce" />
              </div>
              <h3 className="text-base font-bold text-white">Select a Device to Inspect</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Click on any registered device from the left directory to view its live GPS coordinates, owner information, IMEI tracking history, and interactive map.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
