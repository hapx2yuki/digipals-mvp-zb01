"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarRange,
  MapPinned,
  MessageSquareText,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatShortDate,
  getDashboard,
  getStatusTone,
  parseDataSource,
} from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  MetricCard,
  PageErrorState,
  PageFrame,
  PageSkeleton,
  SectionSparkle,
} from "@/components/app/page-ui";

export default function DashboardScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `dashboard-${source}`,
    loader: () => getDashboard(source),
  });

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={4} rows={3} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "ダッシュボードを読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.kpis.length === 0) {
    return (
      <PageFrame
        title="ダッシュボード"
        description="進行中の会食計画と店候補の状況をまとめて確認できます。"
      >
        <EmptyState
          title="表示できる指標がまだありません"
          description="計画や店候補が登録されると、進行状況と応答率をここで追えるようになります。"
          primaryAction={
            <Button asChild>
              <Link href="/plans/new">計画を作成</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const metricIcons = [CalendarRange, Users, MapPinned, MessageSquareText] as const;

  return (
    <PageFrame
      title="ダッシュボード"
      description="進行中の会食計画、参加可否、店候補の温度感をひと目で把握できます。"
      action={
        <Button asChild size="lg">
          <Link href="/plans/new">
            新しい計画を作成
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {data.kpis.map((kpi, index) => (
          <MetricCard
            key={kpi.id}
            icon={metricIcons[index] ?? CalendarRange}
            label={kpi.label}
            value={kpi.value}
            delta={kpi.delta}
            note={kpi.note}
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>月次の計画作成と確定数</CardTitle>
            <CardDescription>
              計画作成数と予約または日程確定まで進んだ件数の推移です。
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyTrend}>
                <defs>
                  <linearGradient id="createdFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="created"
                  stroke="var(--color-chart-1)"
                  fill="url(#createdFill)"
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="confirmed"
                  stroke="var(--color-chart-2)"
                  fillOpacity={0}
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>曜日別の応答率</CardTitle>
            <CardDescription>
              参加可否の回収率と同時に比較される店候補数を見ています。
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.responseTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar
                  dataKey="responseRate"
                  radius={[10, 10, 0, 0]}
                  fill="var(--color-chart-2)"
                />
                <Bar
                  dataKey="shortlistedVenues"
                  radius={[10, 10, 0, 0]}
                  fill="var(--color-chart-4)"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>直近の計画</CardTitle>
              <CardDescription>優先順位の高い会食計画をすぐに確認できます。</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/plans">
                計画一覧へ
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recentPlans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-2xl border border-border/70 bg-background/70 p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{plan.title}</h3>
                      <Badge variant={getStatusTone(plan.status)}>{plan.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatShortDate(plan.scheduledDate)} ・ {plan.area} ・ {plan.guestCount}名
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">
                      次の一手: {plan.nextAction}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/plans/${plan.id}`}>詳細</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <SectionSparkle
            title="今週の気づき"
            description="丸の内と銀座は木曜夜の埋まりが早く、予約導線は二段構えにすると失注しにくい傾向です。"
          />
          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>運用メモ</CardTitle>
              <CardDescription>会食オペレーションで詰まりやすいポイントです。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.alerts.map((alert) => (
                <div
                  key={alert}
                  className="rounded-2xl border border-border/70 bg-background/70 px-4 py-3 text-sm leading-6 text-muted-foreground"
                >
                  {alert}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}
