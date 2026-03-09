"use client";

import { startTransition, useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Search, Sparkles, Store } from "lucide-react";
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
  getVenues,
  getVenueTone,
  parseDataSource,
  shortlistVenue,
  type Venue,
} from "@/lib/ui/digipals-data";
import { useDebounce } from "@/hooks/use-debounce";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
  PaginationBar,
  SectionSparkle,
} from "@/components/app/page-ui";

const PAGE_SIZE = 4;

export default function VenuesScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `venues-${source}`,
    loader: () => getVenues(source),
  });
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sort, setSort] = useState("score-desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, DEBOUNCE_MS);
  const deferredSearch = useDeferredValue(debouncedSearch);

  useEffect(() => {
    startTransition(() => {
      setPage(1);
    });
  }, [deferredSearch, areaFilter, categoryFilter, sort]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={4} rows={3} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "店候補を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.length === 0) {
    return (
      <PageFrame
        title="店候補"
        description="会食の温度感に合う店候補を比較し、予約に回す優先順位を決められます。"
      >
        <EmptyState
          title="店候補がまだありません"
          description="店候補データが追加されると、ここから比較とショートリスト化ができます。"
          primaryAction={
            <Button asChild>
              <Link href="/plans/new">先に計画を作成</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const filteredVenues = data
    .filter((venue) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [venue.name, venue.area, venue.category, venue.fit, venue.highlights.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesArea = areaFilter === "all" || venue.area === areaFilter;
      const matchesCategory =
        categoryFilter === "all" || venue.category === categoryFilter;

      return matchesSearch && matchesArea && matchesCategory;
    })
    .sort((left, right) => {
      if (sort === "walk-asc") {
        return left.travelMinutes - right.travelMinutes;
      }

      if (sort === "budget-asc") {
        return left.budgetPerPerson.localeCompare(right.budgetPerPerson, "ja");
      }

      return right.score - left.score;
    });

  const totalPages = Math.max(1, Math.ceil(filteredVenues.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedVenues = filteredVenues.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleShortlist = async (venue: Venue) => {
    const request = shortlistVenue(venue, source);
    toast.promise(request, {
      loading: "店候補に追加しています...",
      success: (result) => result.message,
      error: (shortlistError) =>
        shortlistError instanceof Error
          ? shortlistError.message
          : "店候補の追加に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="店候補"
      description="商談、採用、提携など会食の目的に合わせて店候補の優先順位を調整できます。"
      action={
        <Button asChild size="lg">
          <Link href="/plans/new">
            <ArrowRight className="size-4" />
            新規計画へ
          </Link>
        </Button>
      }
    >
      <SectionSparkle
        title="比較の見方"
        description="スコアは店の雰囲気、徒歩導線、会話しやすさ、予算のバランスをまとめた目安です。"
      />

      <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/90 px-6 py-6 shadow-sm md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="店名、エリア、特徴で検索"
              className="pl-9"
            />
          </div>
          <Select value={areaFilter} onValueChange={setAreaFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="エリア" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのエリア</SelectItem>
              {Array.from(new Set(data.map((venue) => venue.area))).map((area) => (
                <SelectItem key={area} value={area}>
                  {area}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="ジャンル" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのジャンル</SelectItem>
              {Array.from(new Set(data.map((venue) => venue.category))).map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="並び順" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score-desc">スコア順</SelectItem>
              <SelectItem value="walk-asc">徒歩時間が短い順</SelectItem>
              <SelectItem value="budget-asc">予算が軽い順</SelectItem>
            </SelectContent>
          </Select>
      </div>

      {filteredVenues.length === 0 ? (
        <EmptyState
          title="条件に合う店候補がありません"
          description="エリアやジャンルの条件を緩めると、別の候補が表示されます。"
          primaryAction={
            <Button
              onClick={() => {
                setSearch("");
                setAreaFilter("all");
                setCategoryFilter("all");
                setSort("score-desc");
              }}
            >
              条件をクリア
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 xl:grid-cols-2">
            {pagedVenues.map((venue) => (
              <Card key={venue.id} className="border-border/70 bg-card/90 shadow-sm">
                <CardHeader className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle>{venue.name}</CardTitle>
                      <CardDescription>
                        {venue.area} ・ {venue.category} ・ 徒歩{venue.travelMinutes}分
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      <Badge variant={getVenueTone(venue.status)}>{venue.status}</Badge>
                      <p className="mt-2 text-2xl font-semibold">{venue.score}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-7 text-muted-foreground">{venue.fit}</p>
                  <div className="flex flex-wrap gap-2">
                    {venue.highlights.map((highlight) => (
                      <Badge key={highlight} variant="outline">
                        {highlight}
                      </Badge>
                    ))}
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
                    <p className="text-sm text-muted-foreground">目安予算</p>
                    <p className="mt-2 font-medium">{venue.budgetPerPerson}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => void handleShortlist(venue)}>
                      <Sparkles className="size-4" />
                      候補に追加
                    </Button>
                    {venue.assignedPlanIds[0] ? (
                      <Button asChild variant="outline">
                        <Link href={`/plans/${venue.assignedPlanIds[0]}/reservation`}>
                          予約導線へ
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild variant="outline">
                        <Link href="/plans">
                          計画に紐づける
                          <Store className="size-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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
