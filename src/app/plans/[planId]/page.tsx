import { Suspense } from "react";
import type { Metadata } from "next";

import PlanDetailScreen from "@/components/app/plan-detail-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "計画詳細",
  description: "参加状況、候補日、店候補、次の一手をまとめて確認できます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={2} rows={4} withToolbar={false} />}>
      <PlanDetailScreen />
    </Suspense>
  );
}
