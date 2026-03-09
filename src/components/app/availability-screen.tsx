"use client";

import { startTransition, useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Clock3, Send, Search } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEBOUNCE_MS,
  formatShortDate,
  getAvailability,
  nudgeAvailability,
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

const PAGE_SIZE = 5;

export default function AvailabilityScreen() {
  const params = useParams<{ planId: string }>();
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const planId = params.planId;
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `availability-${planId}-${source}`,
    loader: () => getAvailability(planId, source),
  });
  const [search, setSearch] = useState("");
  const [responseFilter, setResponseFilter] = useState("all");
  const [sort, setSort] = useState("updated-desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, DEBOUNCE_MS);
  const deferredSearch = useDeferredValue(debouncedSearch);

  useEffect(() => {
    startTransition(() => {
      setPage(1);
    });
  }, [deferredSearch, responseFilter, sort]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={3} rows={4} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "空き状況を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.participants.length === 0) {
    return (
      <PageFrame
        title="空き状況サマリー"
        description="参加可否の回収状況と最も集まりやすい候補日を確認できます。"
      >
        <EmptyState
          title="回答データがありません"
          description="参加者の候補日回答が入ると、ここで最適な会食日を比較できます。"
          primaryAction={
            <Button asChild>
              <Link href={`/plans/${planId}`}>計画詳細へ戻る</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const filteredParticipants = data.participants
    .filter((participant) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [participant.name, participant.team, participant.preferredArea, participant.note]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesResponse =
        responseFilter === "all" || participant.response === responseFilter;

      return matchesSearch && matchesResponse;
    })
    .sort((left, right) => {
      if (sort === "name-asc") {
        return left.name.localeCompare(right.name, "ja");
      }

      if (sort === "response-asc") {
        return left.response.localeCompare(right.response, "ja");
      }

      return right.updatedAt.localeCompare(left.updatedAt);
    });

  const totalPages = Math.max(1, Math.ceil(filteredParticipants.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedParticipants = filteredParticipants.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleNudge = async () => {
    const request = nudgeAvailability(planId, source);
    toast.promise(request, {
      loading: "催促を送信しています...",
      success: (result) => result.message,
      error: (nudgeError) =>
        nudgeError instanceof Error
          ? nudgeError.message
          : "催促の送信に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="空き状況サマリー"
      description={`${data.plan.title} の回答回収状況です。最も集まりやすい候補日と未回答者を整理しています。`}
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void handleNudge()}>
            <Send className="size-4" />
            未回答へ催促
          </Button>
          <Button asChild>
            <Link href={`/plans/${planId}/reservation`}>予約・共有へ</Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>回答率</CardDescription>
            <CardTitle>{data.summary.responseRate}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={data.summary.responseRate} />
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>最有力候補</CardDescription>
            <CardTitle>{data.summary.bestSlot}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            集まりやすい候補日として優先度が高いスロットです。
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>未確定</CardDescription>
            <CardTitle>{data.summary.undecided}名</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            再調整または未回答のメンバー数です。
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/70 bg-card/90 shadow-sm">
        <CardHeader>
          <CardTitle>候補日別の空き状況</CardTitle>
          <CardDescription>参加可・再調整・辞退の人数を比較しています。</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {data.slots.map((slot) => {
            const score = Math.round(
              (slot.available / (slot.available + slot.tentative + slot.declined)) * 100
            );

            return (
              <div
                key={slot.label}
                className="rounded-2xl border border-border/70 bg-background/70 p-4"
              >
                <p className="font-medium">{slot.label}</p>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">参加可</span>
                    <span>{slot.available}名</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">再調整</span>
                    <span>{slot.tentative}名</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">辞退</span>
                    <span>{slot.declined}名</span>
                  </div>
                </div>
                <Progress className="mt-4" value={score} />
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/90 px-6 py-6 shadow-sm md:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="参加者名、チーム、希望エリアで検索"
              className="pl-9"
            />
          </div>
          <Select value={responseFilter} onValueChange={setResponseFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="回答状況" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべての回答状況</SelectItem>
              <SelectItem value="参加可">参加可</SelectItem>
              <SelectItem value="再調整">再調整</SelectItem>
              <SelectItem value="未回答">未回答</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="並び順" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updated-desc">更新が新しい順</SelectItem>
              <SelectItem value="name-asc">名前順</SelectItem>
              <SelectItem value="response-asc">回答ステータス順</SelectItem>
            </SelectContent>
          </Select>
      </div>

      {filteredParticipants.length === 0 ? (
        <EmptyState
          title="条件に合う参加者がいません"
          description="検索条件を緩めると、別の参加者が表示されます。"
          primaryAction={
            <Button
              onClick={() => {
                setSearch("");
                setResponseFilter("all");
                setSort("updated-desc");
              }}
            >
              条件をクリア
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {pagedParticipants.map((participant) => (
            <Card key={participant.id} className="border-border/70 bg-card/90 shadow-sm">
              <CardContent className="grid gap-4 px-6 py-5 lg:grid-cols-[0.9fr_1.1fr_auto] lg:items-center">
                <div className="space-y-1">
                  <p className="font-medium">{participant.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {participant.team} ・ {participant.preferredArea}
                  </p>
                </div>
                <p className="text-sm leading-7 text-muted-foreground">
                  {participant.note}
                </p>
                <div className="space-y-2 text-right">
                  <Badge variant={participant.response === "参加可" ? "default" : participant.response === "再調整" ? "outline" : "secondary"}>
                    {participant.response}
                  </Badge>
                  <p className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                    <Clock3 className="size-3" />
                    {formatShortDate(participant.updatedAt)}
                  </p>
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
