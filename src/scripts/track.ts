// Send a custom analytics event through whichever loader Analytics.astro set up.
//
//   GTM mode: dataLayer.push({ event, ...params }). In GTM, a Custom Event
//             trigger on the event name fires a GA4 Event tag.
//   GA mode:  gtag('event', name, params), sent straight to GA4.
//   Neither:  does nothing (local builds, blocked scripts).
//
// The promise resolves once the event has been handed off, or after `timeout`
// ms at the latest, so callers can await it before leaving the page without
// a blocked or slow tag ever stalling the visitor.

type Params = Record<string, string | number | boolean | undefined>;

type AnalyticsWindow = Window & {
  bpAnalytics?: 'gtm' | 'ga';
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export function track(event: string, params: Params = {}, timeout = 1000): Promise<void> {
  const w = window as AnalyticsWindow;
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => { if (!done) { done = true; resolve(); } };
    setTimeout(finish, timeout);
    try {
      if (w.bpAnalytics === 'gtm' && Array.isArray(w.dataLayer)) {
        // eventCallback runs after GTM has fired the tags for this event.
        w.dataLayer.push({ event, ...params, eventCallback: finish, eventTimeout: timeout });
      } else if (w.bpAnalytics === 'ga' && typeof w.gtag === 'function') {
        w.gtag('event', event, { ...params, event_callback: finish, event_timeout: timeout });
      } else {
        finish();
      }
    } catch {
      finish();
    }
  });
}

/** A form was submitted successfully. GA4's recommended event for leads. */
export const trackLead = (lead_source: string) => track('generate_lead', { lead_source });
