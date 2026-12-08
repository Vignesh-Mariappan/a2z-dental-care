/**
 * Feature flags. Owner: lead.
 * Flip to `true` only when the real, consented assets exist (see README › Feature flags).
 */
export const flags = {
  /** Our clinic photo gallery (bento + lightbox). Off until real clinic photos exist. */
  gallery: false,
  /** Before/after smile slider. Off until real, consented patient photos exist. */
  beforeAfter: false,
} as const;

export type FeatureFlag = keyof typeof flags;
