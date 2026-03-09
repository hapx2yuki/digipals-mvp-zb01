import { Suspense } from "react";
import type { Metadata } from "next";

import PlansScreen from "@/components/app/plans-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "計画一覧",
  description: "会食計画の進行状況、回答回収、次のアクションを一覧で管理できます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={3} rows={4} />}>
      <PlansScreen />
    </Suspense>
  );
}
