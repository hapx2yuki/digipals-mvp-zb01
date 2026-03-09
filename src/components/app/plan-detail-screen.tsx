"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarClock,
  CircleCheckBig,
  MapPinned,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  advancePlanStage,
  formatLongDate,
  formatShortDate,
  getPlanDetail,
  getStatusTone,
  getVenueTone,
  parseDataSource,
} from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
} from "@/components/app/page-ui";

export default function PlanDetailScreen() {
  const params = useParams<{ planId: string }>();
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const planId = params.planId;
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `plan-detail-${planId}-${source}`,
    loader: () => getPlanDetail(planId, source),
  });

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={2} rows={4} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "計画詳細を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data) {
    return (
      <PageFrame
        title="計画詳細"
        description="会食計画の概要、参加者、店候補の進行状況を確認できます。"
      >
        <EmptyState
          title="計画が見つかりません"
          description="一覧から別の計画を選ぶか、新しい計画を作成してください。"
          primaryAction={
            <Button asChild>
              <Link href="/plans">計画一覧へ戻る</Link>
            </Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link href="/plans/new">新規計画</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const handleAdvance = async () => {
    const request = advancePlanStage(planId, source);
    toast.promise(request, {
      loading: "ステータスを更新しています...",
      success: (result) => result.message,
      error: (advanceError) =>
        advanceError instanceof Error
          ? advanceError.message
          : "ステータス更新に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title={data.plan.title}
      description={`${data.plan.objective}。参加者と候補店の状態を整理し、次の一手を判断しやすくします。`}
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void handleAdvance()}>
            <CircleCheckBig className="size-4" />
            進行を更新
          </Button>
          <Button asChild>
            <Link href={`/plans/${planId}/reservation`}>
              予約・共有へ
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>計画概要</CardTitle>
              <Badge variant={getStatusTone(data.plan.status)}>{data.plan.status}</Badge>
            </div>
            <CardDescription>開催日、主催者、次のアクションを整理しています。</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-2">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">開催予定</p>
                <p className="font-semibold">{formatLongDate(data.plan.scheduledDate)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">主催者</p>
                <p className="font-semibold">{data.plan.host}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">エリア</p>
                <p className="font-semibold">{data.plan.area}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">予算</p>
                <p className="font-semibold">{data.plan.budget}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">参加人数</p>
                <p className="font-semibold">{data.plan.guestCount}名</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">回答済み</p>
                <p className="font-semibold">{data.plan.respondedCount}名</p>
              </div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">次の一手</p>
              <p className="mt-2 font-medium">{data.plan.nextAction}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>進行タイムライン</CardTitle>
            <CardDescription>この計画でこれから押さえるべき節目です。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.timeline.map((item) => (
              <div
                key={`${item.label}-${item.detail}`}
                className="flex gap-4 rounded-2xl border border-border/70 bg-background/70 px-4 py-4"
              >
                <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <CalendarClock className="size-5" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>参加者</CardTitle>
            <CardDescription>参加可否と希望エリアをまとめています。</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[320px] pr-3">
              <div className="space-y-3">
                {data.participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="rounded-2xl border border-border/70 bg-background/70 p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1">
                        <p className="font-medium">{participant.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {participant.team} ・ 希望 {participant.preferredArea}
                        </p>
                      </div>
                      <Badge variant={participant.response === "参加可" ? "default" : participant.response === "再調整" ? "outline" : "secondary"}>
                        {participant.response}
                      </Badge>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {participant.note}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      更新: {formatShortDate(participant.updatedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>会話の設計</CardTitle>
              <CardDescription>当日の流れと気をつけたいポイントです。</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
                <p className="mb-3 flex items-center gap-2 font-medium">
                  <UsersRound className="size-4 text-primary" />
                  話題の流れ
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {data.agenda.map((agenda) => (
                    <p key={agenda}>• {agenda}</p>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
                <p className="mb-3 flex items-center gap-2 font-medium">
                  <MapPinned className="size-4 text-primary" />
                  注意点
                </p>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {data.watchouts.map((watchout) => (
                    <p key={watchout}>• {watchout}</p>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>推奨店候補</CardTitle>
              <CardDescription>この計画に近い温度感の候補です。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.recommendedVenues.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 bg-background/70 px-4 py-4 text-sm text-muted-foreground">
                  まだ紐づく店候補がありません。店候補一覧から追加できます。
                </p>
              ) : (
                data.recommendedVenues.map((venue) => (
                  <div
                    key={venue.id}
                    className="rounded-2xl border border-border/70 bg-background/70 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium">{venue.name}</p>
                      <Badge variant={getVenueTone(venue.status)}>{venue.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {venue.area} ・ {venue.category} ・ 徒歩{venue.travelMinutes}分 ・ {venue.budgetPerPerson}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{venue.fit}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}
