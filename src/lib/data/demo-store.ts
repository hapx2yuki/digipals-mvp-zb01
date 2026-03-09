import { createDemoSeedSnapshot } from "@/lib/data/demo-seed";
import type { DigipalsSnapshot } from "@/lib/types/digipals";

declare global {
  var __DIGIPALS_DEMO_STORE__: DigipalsSnapshot | undefined;
}

export function getDemoStore() {
  if (!globalThis.__DIGIPALS_DEMO_STORE__) {
    globalThis.__DIGIPALS_DEMO_STORE__ = structuredClone(
      createDemoSeedSnapshot(),
    );
  }

  return globalThis.__DIGIPALS_DEMO_STORE__;
}

export function resetDemoStore() {
  globalThis.__DIGIPALS_DEMO_STORE__ = structuredClone(createDemoSeedSnapshot());
}
