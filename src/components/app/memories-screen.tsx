"use client";

import { startTransition, useDeferredValue, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookMarked, Highlighter, Search } from "lucide-react";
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
  formatShortDate,
  getMemories,
  getMemoryTone,
  highlightMemory,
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

export default function MemoriesScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `memories-${source}`,
    loader: () => getMemories(source),
  });
  const [search, setSearch] = useState("");
  const [toneFilter, setToneFilter] = useState("all");
  const [sort, setSort] = useState("date-desc");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, DEBOUNCE_MS);
  const deferredSearch = useDeferredValue(debouncedSearch);

  useEffect(() => {
    startTransition(() => {
      setPage(1);
    });
  }, [deferredSearch, toneFilter, sort]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={3} rows={4} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "会食メモを読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.length === 0) {
    return (
      <PageFrame
        title="会食メモ"
        description="会食後の気づきと再利用したい学びを蓄積しておくページです。"
      >
        <EmptyState
          title="会食メモがまだありません"
          description="会食後の気づきが蓄積されると、次回の会食設計に活かせます。"
          primaryAction={
            <Button asChild>
              <Link href="/plans">計画一覧を見る</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const normalizedSearch = deferredSearch.trim().toLowerCase();
  const filteredMemories = data
    .filter((memory) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [memory.title, memory.summary, memory.tags.join(" "), memory.planTitle, memory.author]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesTone = toneFilter === "all" || memory.tone === toneFilter;

      return matchesSearch && matchesTone;
    })
    .sort((left, right) => {
      if (sort === "plan-asc") {
        return left.planTitle.localeCompare(right.planTitle, "ja");
      }

      return right.date.localeCompare(left.date);
    });

  const totalPages = Math.max(1, Math.ceil(filteredMemories.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedMemories = filteredMemories.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleHighlight = async (memoryId: string) => {
    const request = highlightMemory(memoryId, source);
    toast.promise(request, {
      loading: "会食メモを保存しています...",
      success: (result) => result.message,
      error: (highlightError) =>
        highlightError instanceof Error
          ? highlightError.message
          : "会食メモの保存に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="会食メモ"
      description="会食後の学びを残し、次回の席順、店選び、進行設計に再利用できます。"
      action={
        <Button asChild size="lg">
          <Link href="/plans">
            <BookMarked className="size-4" />
            関連する計画を見る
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
              placeholder="タイトル、タグ、関連計画で検索"
              className="pl-9"
            />
          </div>
          <Select value={toneFilter} onValueChange={setToneFilter}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="トーン" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">すべてのトーン</SelectItem>
              <SelectItem value="成功">成功</SelectItem>
              <SelectItem value="改善">改善</SelectItem>
              <SelectItem value="再訪候補">再訪候補</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="並び順" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-desc">新しい順</SelectItem>
              <SelectItem value="plan-asc">関連計画順</SelectItem>
            </SelectContent>
          </Select>
      </div>

      {filteredMemories.length === 0 ? (
        <EmptyState
          title="条件に合う会食メモがありません"
          description="検索語やトーンの条件を変更すると、別のメモが表示されます。"
          primaryAction={
            <Button
              onClick={() => {
                setSearch("");
                setToneFilter("all");
                setSort("date-desc");
              }}
            >
              条件をクリア
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {pagedMemories.map((memory) => (
            <Card key={memory.id} className="border-border/70 bg-card/90 shadow-sm">
              <CardHeader>
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle>{memory.title}</CardTitle>
                      <Badge variant={getMemoryTone(memory.tone)}>{memory.tone}</Badge>
                    </div>
                    <CardDescription>
                      {memory.planTitle} ・ {memory.author} ・ {formatShortDate(memory.date)}
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => void handleHighlight(memory.id)}>
                    <Highlighter className="size-4" />
                    ハイライト保存
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-7 text-muted-foreground">{memory.summary}</p>
                <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
                  <p className="mb-3 font-medium">再利用したい学び</p>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    {memory.takeaways.map((takeaway) => (
                      <p key={takeaway}>• {takeaway}</p>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {memory.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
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
