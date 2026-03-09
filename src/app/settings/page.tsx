import { Suspense } from "react";
import type { Metadata } from "next";

import SettingsScreen from "@/components/app/settings-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "設定",
  description: "通知、共有範囲、標準エリアなど会食運営の共通設定を整えます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={1} rows={4} withToolbar={false} />}>
      <SettingsScreen />
    </Suspense>
  );
}
