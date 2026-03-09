"use client";

import { startTransition, useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CopyPlus, Plus, Search, SlidersHorizontal } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEBOUNCE_MS,
  duplicatePlan,
  formatShortDate,
  getPlans,
  getStatusTone,
  parseDataSource,
} from "@/lib/ui/digipals-data";
import { useDebounce } from "@/hooks/use-debounce";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
  PaginationBar,
} from "@/components/app/page-ui";

const PAGE_SIZE = 4;

export default function PlansScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `plans-${source}`,
    loader: () => getPlans(source),
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, DEBOUNCE_MS);
  const deferredSearch = useDeferredValue(debouncedSearch);

  useEffect(() => {
    startTransition(() => {
      setPage(1);
    });
  }, [deferredSearch, statusFilter, sort]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={3} rows={4} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "計画一覧を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.length === 0) {
    return (
      <PageFrame
        title="計画一覧"
        description="進行中の会食計画や完了済みの案件を、主催者とステータスごとに管理できます。"
        action={
          <Button asChild>
            <Link href="/plans/new">
              <Plus className="size-4" />
              新規計画
            </Link>
          </Button>
        }
      >
        <EmptyState
          title="まだ計画がありません"
          description="会食の目的と候補日を登録すると、参加可否や店候補の比較をこの画面から追えます。"
          primaryAction={
            <Button asChild>
              <Link href="/plans/new">最初の計画を作成</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const filteredPlans = data
    .filter((plan) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [
          plan.title,
          plan.host,
          plan.area,
          plan.objective,
          plan.company,
          plan.nextAction,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesStatus = statusFilter === "all" || plan.status === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((left, right) => {
      if (sort === "guests-desc") {
        return right.guestCount - left.guestCount;
      }

      if (sort === "response-desc") {
        return right.respondedCount - left.respondedCount;
      }

      if (sort === "updated-desc") {
        return right.updatedAt.localeCompare(left.updatedAt);
      }

      return right.scheduledDate.localeCompare(left.scheduledDate);
    });

  const totalPages = Math.max(1, Math.ceil(filteredPlans.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedPlans = filteredPlans.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleDuplicate = async (planId: string) => {
    const request = duplicatePlan(planId, source);
    toast.promise(request, {
      loading: "計画を複製しています...",
      success: (result) => result.message,
      error: (duplicateError) =>
        duplicateError instanceof Error
          ? duplicateError.message
          : "計画の複製に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="計画一覧"
      description="会食計画を横断で見ながら、参加可否の回収状況と次のアクションを整理できます。"
      action={
        <Button asChild size="lg">
          <Link href="/plans/new">
            <Plus className="size-4" />
            新規計画
          </Link>
        </Button>
      }
    >
      <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/90 px-6 py-6 shadow-sm md:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="計画名、主催者、エリアで検索"
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="ステータス" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのステータス</SelectItem>
              <SelectItem value="調整中">調整中</SelectItem>
              <SelectItem value="候補確定">候補確定</SelectItem>
              <SelectItem value="予約待ち">予約待ち</SelectItem>
              <SelectItem value="完了">完了</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="並び順" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-desc">開催日が近い順</SelectItem>
              <SelectItem value="updated-desc">更新が新しい順</SelectItem>
              <SelectItem value="guests-desc">参加人数が多い順</SelectItem>
              <SelectItem value="response-desc">回答数が多い順</SelectItem>
            </SelectContent>
          </Select>
      </div>

      {filteredPlans.length === 0 ? (
        <EmptyState
          title="条件に合う計画がありません"
          description="検索条件またはステータスを調整すると、別の計画が表示されます。"
          primaryAction={
            <Button
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
                setSort("date-desc");
              }}
            >
              条件をクリア
            </Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link href="/plans/new">新規計画へ</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {pagedPlans.map((plan) => (
            <Card key={plan.id} className="border-border/70 bg-card/90 shadow-sm">
              <CardHeader className="gap-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{plan.title}</CardTitle>
                      <Badge variant={getStatusTone(plan.status)}>{plan.status}</Badge>
                    </div>
                    <CardDescription className="text-sm leading-6">
                      {formatShortDate(plan.scheduledDate)} ・ {plan.area} ・ 主催者 {plan.host}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <SlidersHorizontal className="size-4" />
                    <span>{plan.nextAction}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 md:grid-cols-4">
                  <div>
                    <p className="text-sm text-muted-foreground">参加人数</p>
                    <p className="font-semibold">{plan.guestCount}名</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">回答済み</p>
                    <p className="font-semibold">{plan.respondedCount}名</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">店候補</p>
                    <p className="font-semibold">{plan.candidateCount}店</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">予算</p>
                    <p className="font-semibold">{plan.budget}</p>
                  </div>
                </div>
                <p className="text-sm leading-7 text-muted-foreground">{plan.objective}</p>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="default" size="sm">
                    <Link href={`/plans/${plan.id}`}>
                      詳細
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/plans/${plan.id}/availability`}>空き状況</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/plans/${plan.id}/reservation`}>予約・共有</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleDuplicate(plan.id)}
                  >
                    <CopyPlus className="size-4" />
                    複製
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          <PaginationBar
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </PageFrame>
  );
}
