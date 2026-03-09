import { Suspense } from "react";
import type { Metadata } from "next";

import ReservationScreen from "@/components/app/reservation-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "予約・共有",
  description: "予約確定と参加者向けの最終共有を一つの画面で進められます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={2} rows={4} withToolbar={false} />}>
      <ReservationScreen />
    </Suspense>
  );
}
