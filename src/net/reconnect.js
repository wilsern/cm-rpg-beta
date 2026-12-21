// Retry policy from the plan: 5 tries, 3 seconds apart, with the count shown on screen.
export const RETRY_MAX = 5, RETRY_GAP = 3000;

export class Retry {
  constructor(max = RETRY_MAX, gap = RETRY_GAP) { this.max = max; this.gap = gap; this.n = 0; }
  // Call after a failed try. Returns true while another try is allowed.
  next() { this.n++; return this.n <= this.max; }
  reset() { this.n = 0; }
}
