import { Suspense } from "react";
import type { Metadata } from "next";

import MemoriesScreen from "@/components/app/memories-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "会食メモ",
  description: "会食後の気づきや再利用したい学びを蓄積し、次回の準備に活かせます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={3} rows={4} />}>
      <MemoriesScreen />
    </Suspense>
  );
}
