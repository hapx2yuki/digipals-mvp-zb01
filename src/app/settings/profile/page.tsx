import { Suspense } from "react";
import type { Metadata } from "next";

import ProfileScreen from "@/components/app/profile-screen";
import { PageSkeleton } from "@/components/app/page-ui";

export const metadata: Metadata = {
  title: "プロフィール",
  description: "主催者プロフィール、連絡先、よく使う条件を最新の状態に保てます。",
};

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton cards={1} rows={5} withToolbar={false} />}>
      <ProfileScreen />
    </Suspense>
  );
}
