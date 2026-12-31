import type { readShowreel } from '../../scripts/showreel.mjs';

declare const __GAMMA_SHOWREEL__: ReturnType<typeof readShowreel>;
export const showreel = typeof __GAMMA_SHOWREEL__ === 'undefined' ? null : __GAMMA_SHOWREEL__;
