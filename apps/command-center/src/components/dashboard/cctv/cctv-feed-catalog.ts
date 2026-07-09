export type DetectionPriority = "normal" | "alert" | "emergency";

export interface MotionTrack {
  id: string;
  label: string;
  kind: "vehicle" | "pedestrian" | "emergency";
  priority: DetectionPriority;
  confidence: number;
  start: number;
  end: number;
  y: number;
  w: number;
  h: number;
  xStart: number;
  xEnd: number;
}

export interface CameraFeedSource {
  videoUrl: string;
  posterUrl: string;
  scene: "intersection" | "highway" | "urban" | "tunnel" | "harbor";
  tracks: MotionTrack[];
}

const INTERSECTION_VIDEO =
  "https://videos.pexels.com/video-files/4434242/ae0c575cd823af4fca3dce10632d906a/720p/4434242-uhd_3840_2160_25fps.mp4";

const HIGHWAY_VIDEO =
  "https://videos.pexels.com/video-files/3255129/2b26f362-5670-4820-847a-01031043a06b/720p/3255129-uhd_2560_1440_25fps.mp4";

const URBAN_NIGHT_VIDEO =
  "https://videos.pexels.com/video-files/4990272/7ad689fb0431288e0b549702b413e970/720p/4990272-uhd_3840_2160_25fps.mp4";

const CITY_DAY_VIDEO =
  "https://videos.pexels.com/video-files/854397/7a8474c0d4f6c8f2f9e8d0f0f0f0f0f0/720p/854397-hd_1280_720_25fps.mp4";

const intersectionTracks: MotionTrack[] = [
  { id: "i1", label: "Sedan", kind: "vehicle", priority: "normal", confidence: 96, start: 1.4, end: 5.6, y: 58, w: 11, h: 7, xStart: 108, xEnd: -14 },
  { id: "i2", label: "SUV", kind: "vehicle", priority: "normal", confidence: 93, start: 3.8, end: 8.2, y: 61, w: 13, h: 8, xStart: 112, xEnd: -12 },
  { id: "i3", label: "Pedestrian", kind: "pedestrian", priority: "alert", confidence: 91, start: 6.5, end: 9.8, y: 48, w: 4, h: 9, xStart: 72, xEnd: 78 },
  { id: "i4", label: "Van", kind: "vehicle", priority: "normal", confidence: 94, start: 10.5, end: 15.0, y: 59, w: 14, h: 8, xStart: 105, xEnd: -16 },
];

const highwayTracks: MotionTrack[] = [
  { id: "h1", label: "Car", kind: "vehicle", priority: "normal", confidence: 97, start: 0.8, end: 4.5, y: 54, w: 10, h: 6, xStart: 104, xEnd: -10 },
  { id: "h2", label: "Truck", kind: "vehicle", priority: "normal", confidence: 95, start: 4.0, end: 9.5, y: 52, w: 18, h: 9, xStart: 110, xEnd: -18 },
  { id: "h3", label: "Car", kind: "vehicle", priority: "normal", confidence: 92, start: 8.0, end: 11.5, y: 62, w: 9, h: 5, xStart: 102, xEnd: -8 },
  { id: "h4", label: "Motorcycle", kind: "vehicle", priority: "normal", confidence: 89, start: 12.0, end: 14.2, y: 60, w: 6, h: 5, xStart: 95, xEnd: 20 },
];

const urbanNightTracks: MotionTrack[] = [
  { id: "u1", label: "Taxi", kind: "vehicle", priority: "normal", confidence: 94, start: 2.0, end: 6.8, y: 57, w: 12, h: 7, xStart: 106, xEnd: -12 },
  { id: "u2", label: "Bus", kind: "vehicle", priority: "normal", confidence: 98, start: 7.5, end: 13.5, y: 55, w: 20, h: 10, xStart: 115, xEnd: -22 },
  { id: "u3", label: "Pedestrian", kind: "pedestrian", priority: "alert", confidence: 90, start: 11.0, end: 13.0, y: 46, w: 3.5, h: 8, xStart: 40, xEnd: 46 },
];

const harborTracks: MotionTrack[] = [
  { id: "b1", label: "Pickup", kind: "vehicle", priority: "normal", confidence: 93, start: 1.0, end: 5.5, y: 60, w: 12, h: 7, xStart: 108, xEnd: -14 },
  { id: "b2", label: "Ambulance", kind: "emergency", priority: "emergency", confidence: 99, start: 6.0, end: 10.5, y: 58, w: 14, h: 8, xStart: 110, xEnd: -10 },
];

const DEFAULT_SOURCE: CameraFeedSource = {
  videoUrl: INTERSECTION_VIDEO,
  posterUrl: "https://images.pexels.com/photos/54286/pexels-photo-54286.jpeg?auto=compress&cs=tinysrgb&w=1280",
  scene: "intersection",
  tracks: intersectionTracks,
};

const SOURCE_BY_SCENE: Record<CameraFeedSource["scene"], CameraFeedSource> = {
  intersection: {
    videoUrl: INTERSECTION_VIDEO,
    posterUrl: "https://images.pexels.com/photos/54286/pexels-photo-54286.jpeg?auto=compress&cs=tinysrgb&w=1280",
    scene: "intersection",
    tracks: intersectionTracks,
  },
  highway: {
    videoUrl: HIGHWAY_VIDEO,
    posterUrl: "https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg?auto=compress&cs=tinysrgb&w=1280",
    scene: "highway",
    tracks: highwayTracks,
  },
  urban: {
    videoUrl: URBAN_NIGHT_VIDEO,
    posterUrl: "https://images.pexels.com/photos/1884574/pexels-photo-1884574.jpeg?auto=compress&cs=tinysrgb&w=1280",
    scene: "urban",
    tracks: urbanNightTracks,
  },
  tunnel: {
    videoUrl: HIGHWAY_VIDEO,
    posterUrl: "https://images.pexels.com/photos/1118448/pexels-photo-1118448.jpeg?auto=compress&cs=tinysrgb&w=1280",
    scene: "tunnel",
    tracks: highwayTracks,
  },
  harbor: {
    videoUrl: INTERSECTION_VIDEO,
    posterUrl: "https://images.pexels.com/photos/753619/pexels-photo-753619.jpeg?auto=compress&cs=tinysrgb&w=1280",
    scene: "harbor",
    tracks: harborTracks,
  },
};

const CAMERA_SCENE_MAP: Record<string, CameraFeedSource["scene"]> = {
  "cam-101": "intersection",
  "cam-102": "urban",
  "cam-103": "tunnel",
  "cam-104": "intersection",
  "cam-111": "harbor",
  "cam-112": "intersection",
  "cam-121": "highway",
  "cam-122": "urban",
  "cam-131": "urban",
  "cam-132": "intersection",
};

export function resolveCameraFeedSource(cameraId: string, location = "", city = ""): CameraFeedSource {
  const mapped = CAMERA_SCENE_MAP[cameraId];
  if (mapped) return SOURCE_BY_SCENE[mapped];

  const haystack = `${cameraId} ${location} ${city}`.toLowerCase();
  if (haystack.includes("tunnel") || haystack.includes("holland")) return SOURCE_BY_SCENE.tunnel;
  if (haystack.includes("harbor") || haystack.includes("bridge")) return SOURCE_BY_SCENE.harbor;
  if (haystack.includes("airport") || haystack.includes("o'hare") || haystack.includes("highway")) return SOURCE_BY_SCENE.highway;
  if (haystack.includes("night") || haystack.includes("wacker") || haystack.includes("grid")) return SOURCE_BY_SCENE.urban;

  return DEFAULT_SOURCE;
}

export function getActiveTracks(tracks: MotionTrack[], timeSec: number, durationSec: number) {
  if (!durationSec || durationSec <= 0) return [];
  const t = timeSec % durationSec;

  return tracks
    .filter((track) => t >= track.start && t <= track.end)
    .map((track) => {
      const progress = (t - track.start) / (track.end - track.start);
      const x = track.xStart + (track.xEnd - track.xStart) * progress;
      const inFrame = x + track.w > 2 && x < 98;
      return { ...track, x, inFrame };
    })
    .filter((track) => track.inFrame);
}
