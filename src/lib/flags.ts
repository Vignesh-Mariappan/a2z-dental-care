/**
 * Feature flags. Owner: lead.
 * Flip to `true` only when the real, consented assets exist (see README › Feature flags).
 * next.config.ts inlines these as process.env.A2Z_FLAG_* (compiler.define) so a disabled
 * feature's code is stripped from the bundle. Rebuild after changing a flag.
 */
export const flags = {
  /** Our clinic photo gallery (bento + lightbox). Off until real clinic photos exist. */
  gallery: false,
  /** Before/after smile slider. Off until real, consented patient photos exist. */
  beforeAfter: false,
} as const;

export type FeatureFlag = keyof typeof flags;
