import { Suspense } from "react";
import type { Metadata } from "next";

import DashboardScreen from "@/components/app/dashboard-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "ダッシュボード",
  description: "会食計画、回答状況、店候補の進み具合をまとめて確認できます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={4} rows={3} withToolbar={false} />}>
      <DashboardScreen />
    </Suspense>
  );
}
