import { Suspense } from "react";
import type { Metadata } from "next";

import AvailabilityScreen from "@/components/app/availability-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "空き状況サマリー",
  description: "候補日ごとの参加可否と未回答者を見ながら、最終候補日を決められます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={3} rows={4} />}>
      <AvailabilityScreen />
    </Suspense>
  );
}
