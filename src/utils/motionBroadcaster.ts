import { calculateBearing, estimateSpeedKmH } from "./geoUtils";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { UserLocation } from "../types";

export interface MotionRouteWaypoint {
  lat: number;
  lng: number;
  name: string;
}

export type MotionTransportMode = "walk" | "bicycle" | "vehicle";

// Realistic Nepali road corridors with road coordinates
export const REALISTIC_NEPAL_ROUTES: { [key: string]: { name: string; description: string; waypoints: MotionRouteWaypoint[] } } = {
  ringroad: {
    name: "Kathmandu Ring Road Highway",
    description: "High-speed loop connecting Koteshwor, Gwarko, Satdobato, Balkhu, and Kalanki",
    waypoints: [
      { lat: 27.6775, lng: 85.3488, name: "Koteshwor Chowk" },
      { lat: 27.6705, lng: 85.3415, name: "Balkumari Bridge" },
      { lat: 27.6661, lng: 85.3332, name: "Gwarko Flyover" },
      { lat: 27.6582, lng: 85.3251, name: "Satdobato Intersection" },
      { lat: 27.6635, lng: 85.3142, name: "Mahalaxmisthan" },
      { lat: 27.6682, lng: 85.3081, name: "Ekantakuna" },
      { lat: 27.6835, lng: 85.2952, name: "Balkhu Chowk" },
      { lat: 27.6938, lng: 85.2818, name: "Kalanki Underpass" },
      { lat: 27.7082, lng: 85.2865, name: "Swoyambhu Ring Road" },
      { lat: 27.7285, lng: 85.3021, name: "Balaju Chowk" },
      { lat: 27.7341, lng: 85.3168, name: "Gongabu New Buspark" },
      { lat: 27.7372, lng: 85.3345, name: "Maharajgunj Chakrapath" },
      { lat: 27.7202, lng: 85.3521, name: "Chabahil Chowk" },
      { lat: 27.7058, lng: 85.3585, name: "Gaushala Airport Road" },
      { lat: 27.6865, lng: 85.3541, name: "Sinamangal / TIA" },
      { lat: 27.6775, lng: 85.3488, name: "Koteshwor Chowk (Loop)" },
    ],
  },
  durbarmarg: {
    name: "Durbar Marg to Thamel Corridor",
    description: "Central urban artery through Narayanhiti, Keshar Mahal, Tridevi Marg, and Thamel",
    waypoints: [
      { lat: 27.7125, lng: 85.3175, name: "Durbar Marg South Gate" },
      { lat: 27.7155, lng: 85.3172, name: "Narayanhiti Museum Gate" },
      { lat: 27.7148, lng: 85.3142, name: "Keshar Mahal Library" },
      { lat: 27.7152, lng: 85.3115, name: "Tridevi Marg Entrance" },
      { lat: 27.7145, lng: 85.3095, name: "Thamel Marg Center" },
      { lat: 27.7128, lng: 85.3075, name: "Chhetrapati Chowk" },
      { lat: 27.7085, lng: 85.3092, name: "Asan Tole Heritage Road" },
      { lat: 27.7042, lng: 85.3118, name: "New Road Gate" },
      { lat: 27.7055, lng: 85.3162, name: "Ratna Park / Tundikhel" },
      { lat: 27.7125, lng: 85.3175, name: "Durbar Marg Loop" },
    ],
  },
  patan: {
    name: "Lalitpur City Corridor",
    description: "Urban route through Kupondole, Pulchowk, Jawalakhel, and Patan Durbar Square",
    waypoints: [
      { lat: 27.6895, lng: 85.3165, name: "Kupondole Bridge" },
      { lat: 27.6832, lng: 85.3175, name: "Pulchowk Engineering Campus" },
      { lat: 27.6755, lng: 85.3155, name: "Jawalakhel Zoo Chowk" },
      { lat: 27.6695, lng: 85.3218, name: "Lagankhel Bus Park" },
      { lat: 27.6728, lng: 85.3255, name: "Mangalbazar / Patan Durbar Square" },
      { lat: 27.6782, lng: 85.3232, name: "Patan Dhoka Heritage Gate" },
      { lat: 27.6895, lng: 85.3165, name: "Kupondole Loop" },
    ],
  },
  pokhara: {
    name: "Pokhara Lakeside Scenic Corridor",
    description: "Phewa Lake perimeter route along Baidam, Center Point, and Damside",
    waypoints: [
      { lat: 28.2095, lng: 83.9585, name: "Hallan Chowk / North Lakeside" },
      { lat: 28.2142, lng: 83.9615, name: "Center Point Lakeside" },
      { lat: 28.2185, lng: 83.9662, name: "Barahi Temple Ghat" },
      { lat: 28.2015, lng: 83.9725, name: "Baidam Tourist Hub" },
      { lat: 28.1925, lng: 83.9795, name: "Damside Park Viewpoint" },
      { lat: 28.2095, lng: 83.9585, name: "Lakeside Return Loop" },
    ],
  },
};

export class LiveDeviceMotionSimulator {
  private timer: any = null;
  private currentWaypointIndex: number = 0;
  private progressBetweenWaypoints: number = 0;
  private currentLat: number = 27.7172;
  private currentLng: number = 85.324;
  private mode: MotionTransportMode = "vehicle";
  private routeKey: string = "ringroad";
  private isBroadcasting: boolean = false;
  private onPositionUpdate: (location: UserLocation) => void;
  private uid: string;
  private deviceId?: string;

  constructor(
    uid: string,
    onPositionUpdate: (location: UserLocation) => void,
    deviceId?: string,
    initialRoute: string = "ringroad",
    initialMode: MotionTransportMode = "vehicle"
  ) {
    this.uid = uid;
    this.onPositionUpdate = onPositionUpdate;
    this.deviceId = deviceId;
    this.routeKey = initialRoute;
    this.mode = initialMode;

    const route = REALISTIC_NEPAL_ROUTES[this.routeKey] || REALISTIC_NEPAL_ROUTES.ringroad;
    if (route.waypoints.length > 0) {
      this.currentLat = route.waypoints[0].lat;
      this.currentLng = route.waypoints[0].lng;
    }
  }

  public setTransportMode(mode: MotionTransportMode) {
    this.mode = mode;
  }

  public setRoute(routeKey: string) {
    if (REALISTIC_NEPAL_ROUTES[routeKey]) {
      this.routeKey = routeKey;
      this.currentWaypointIndex = 0;
      this.progressBetweenWaypoints = 0;
      const route = REALISTIC_NEPAL_ROUTES[routeKey];
      this.currentLat = route.waypoints[0].lat;
      this.currentLng = route.waypoints[0].lng;
    }
  }

  public isActive(): boolean {
    return this.isBroadcasting;
  }

  public start() {
    if (this.isBroadcasting) return;
    this.isBroadcasting = true;

    // Movement speed step settings
    // vehicle: ~40 km/h (~11 m/s -> ~16.5m per 1.5s update)
    // bicycle: ~18 km/h (~5 m/s -> ~7.5m per 1.5s update)
    // walk: ~5 km/h (~1.4 m/s -> ~2.1m per 1.5s update)
    const intervalMs = 1500;

    this.timer = setInterval(() => {
      this.advanceOneStep();
    }, intervalMs);

    // Initial trigger immediately
    this.advanceOneStep();
  }

  public stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isBroadcasting = false;
  }

  private advanceOneStep() {
    const route = REALISTIC_NEPAL_ROUTES[this.routeKey] || REALISTIC_NEPAL_ROUTES.ringroad;
    const waypoints = route.waypoints;
    if (waypoints.length < 2) return;

    const p1 = waypoints[this.currentWaypointIndex];
    const nextIndex = (this.currentWaypointIndex + 1) % waypoints.length;
    const p2 = waypoints[nextIndex];

    // Step fraction depends on mode
    const stepFraction =
      this.mode === "vehicle" ? 0.08 : this.mode === "bicycle" ? 0.04 : 0.015;

    this.progressBetweenWaypoints += stepFraction;

    if (this.progressBetweenWaypoints >= 1) {
      this.progressBetweenWaypoints = 0;
      this.currentWaypointIndex = nextIndex;
    }

    const t = this.progressBetweenWaypoints;
    // Linear interpolation between waypoints with tiny realistic GPS jitter
    const jitterLat = (Math.random() - 0.5) * 0.00003;
    const jitterLng = (Math.random() - 0.5) * 0.00003;

    const prevLat = this.currentLat;
    const prevLng = this.currentLng;

    this.currentLat = p1.lat + (p2.lat - p1.lat) * t + jitterLat;
    this.currentLng = p1.lng + (p2.lng - p1.lng) * t + jitterLng;

    // Calculate forward heading bearing along the road
    const heading = calculateBearing(prevLat, prevLng, this.currentLat, this.currentLng);

    // Calculate speed
    const baseSpeed =
      this.mode === "vehicle" ? 38 + Math.random() * 8 : this.mode === "bicycle" ? 16 + Math.random() * 4 : 4.5 + Math.random() * 1.2;
    const speed = Math.round(baseSpeed * 10) / 10;

    const accuracy = this.mode === "vehicle" ? 12 : 8;

    const locUpdate: UserLocation = {
      lat: this.currentLat,
      lng: this.currentLng,
      heading,
      speed,
      accuracy,
      timestamp: new Date().toISOString(),
    };

    // Notify local caller for instant smooth UI reaction
    this.onPositionUpdate(locUpdate);

    // Broadcast to Firestore so remote observers (Admin, Dispatchers, Police) see real movement
    this.syncToFirestore(locUpdate);
  }

  private async syncToFirestore(loc: UserLocation) {
    if (!this.uid) return;
    try {
      const userRef = doc(db, "users", this.uid);
      const updatePayload: any = {
        lastLocation: loc,
        updatedAt: new Date().toISOString(),
      };

      if (this.deviceId) {
        updatePayload[`devices.${this.deviceId}.lastLocation`] = loc;
        updatePayload[`devices.${this.deviceId}.updatedAt`] = new Date().toISOString();
      }

      await updateDoc(userRef, updatePayload);
    } catch (err) {
      // Local storage fallback for offline / mock testing
      const localUsers = localStorage.getItem("khoji_all_users");
      if (localUsers) {
        try {
          const uList = JSON.parse(localUsers);
          const target = uList.find((u: any) => u.uid === this.uid);
          if (target) {
            target.lastLocation = loc;
            if (this.deviceId && target.devices?.[this.deviceId]) {
              target.devices[this.deviceId].lastLocation = loc;
            }
            localStorage.setItem("khoji_all_users", JSON.stringify(uList));
          }
        } catch {}
      }
    }
  }
}
