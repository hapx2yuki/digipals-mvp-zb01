import { Suspense } from "react";
import type { Metadata } from "next";

import PlanFormScreen from "@/components/app/plan-form-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "新規計画",
  description: "目的、候補日、人数、予算をまとめて登録して新しい会食計画を作成します。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={1} rows={6} withToolbar={false} />}>
      <PlanFormScreen />
    </Suspense>
  );
}
