/** The single plan offered during the closed beta: one child, 19.99 GEL per
 * 30-day period. Multiple-child plans are not sold while the beta runs, so no
 * per-family student limit has to be enforced in software. */
export const FAMILY_PLANS = [
 {name:'Solo', price:'19.99', students:1},
] as const;
