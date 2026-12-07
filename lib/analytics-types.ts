export type AnalyticsEventType = "page_view" | "download_click" | "outbound_click" | "engagement";

export interface AnalyticsEvent {
  id: string;
  timestamp: string;
  type: AnalyticsEventType;
  visitorId: string;
  sessionId: string;
  path: string;
  appSlug: string | null;
  destination: string | null;
  referrer: string;
  campaign: string;
  ip: string;
  country: string;
  countryCode: string;
  region: string;
  city: string;
  device: string;
  browser: string;
  os: string;
  screen: string;
  language: string;
  timezone: string;
  activeSeconds: number;
  scrollDepth: number;
}

export interface AnalyticsReport {
  events: AnalyticsEvent[];
  days: number;
  generatedAt: string;
  truncated: boolean;
  storage: "Netlify Blobs" | "Local development";
}
