import { Suspense } from "react";
import type { Metadata } from "next";

import VenuesScreen from "@/components/app/venues-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "店候補",
  description: "会食の目的と条件に合う店候補を比較し、予約へ進む優先順位を決められます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={4} rows={3} />}>
      <VenuesScreen />
    </Suspense>
  );
}
