// Vercel Web Analytics and Speed Insights: pageviews and vitals only, no custom events (Hobby plan, BUILD-SPEC §11).
// Called directly instead of through the Astro components, which report build-time paths such as /care.html.
// Query strings and fragments are dropped before anything is sent.
import { inject } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";

const withoutQuery = (event) => ({ ...event, url: event.url.split(/[?#]/)[0] });

inject({ beforeSend: withoutQuery });
injectSpeedInsights({ beforeSend: withoutQuery });
