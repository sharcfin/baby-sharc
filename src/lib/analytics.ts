/**
 * The only way the app sends its own analytics events. Sends nothing when the visitor's
 * browser sends Global Privacy Control. Properties must be action enums and sample-status
 * booleans only, never company inputs.
 */
export function track(event: string, properties?: Record<string, string | boolean>): void {
  if (typeof window === "undefined") return;
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true)
    return;
  window.__lovableEvents?.track?.(event, properties);
}
