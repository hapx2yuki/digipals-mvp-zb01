"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CalendarPlus } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  getPlanFormData,
  parseDataSource,
  savePlanDraft,
} from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
} from "@/components/app/page-ui";

const planFormSchema = z.object({
  title: z.string().min(3, "計画名を入力してください。"),
  host: z.string().min(1, "主催者を選択してください。"),
  area: z.string().min(1, "エリアを選択してください。"),
  scheduledDate: z.string().min(1, "候補日を入力してください。"),
  startTime: z.string().min(1, "開始時刻を入力してください。"),
  budget: z.string().min(1, "予算を入力してください。"),
  guestCount: z.number().min(2, "2名以上を指定してください。"),
  objective: z.string().min(1, "目的を選択してください。"),
  note: z.string().min(10, "メモは10文字以上で入力してください。"),
  focusTag: z.string().min(1, "注力ポイントを入力してください。"),
});

type PlanFormValues = z.infer<typeof planFormSchema>;

export default function PlanFormScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `plan-form-${source}`,
    loader: () => getPlanFormData(source),
  });
  const form = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      title: "",
      host: "",
      area: "",
      scheduledDate: "",
      startTime: "19:00",
      budget: "8,000円 / 人",
      guestCount: 4,
      objective: "",
      note: "",
      focusTag: "",
    },
  });
  const values = useWatch({ control: form.control });

  useEffect(() => {
    if (!data) {
      return;
    }

    form.reset({
      title: "",
      host: data.hosts[0] ?? "",
      area: data.areas[0] ?? "",
      scheduledDate: "2026-04-20",
      startTime: "19:00",
      budget: "8,000円 / 人",
      guestCount: 4,
      objective: data.objectives[0] ?? "",
      note:
        "先方との関係構築を主目的とし、会話の比重を重視した店選びにしたいです。",
      focusTag: data.defaultTags[0] ?? "",
    });
  }, [data, form]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={1} rows={6} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "計画フォームを読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || data.hosts.length === 0 || data.areas.length === 0) {
    return (
      <PageFrame
        title="新規計画"
        description="主催者、候補日、目的を入力して新しい会食計画を作成します。"
      >
        <EmptyState
          title="フォームの初期設定がありません"
          description="主催者やエリアの候補がまだ用意されていないため、フォームを開けません。"
          primaryAction={
            <Button onClick={retry}>再読み込み</Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link href="/plans">計画一覧へ</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const onSubmit = async (values: PlanFormValues) => {
    const request = savePlanDraft(values, source);
    toast.promise(request, {
      loading: "計画を保存しています...",
      success: (result) => result.message,
      error: (submitError) =>
        submitError instanceof Error
          ? submitError.message
          : "計画の保存に失敗しました。",
    });
    await request;
    router.push("/plans");
  };

  return (
    <PageFrame
      title="新規計画"
      description="目的、参加者数、候補日をまとめて登録し、すぐに調整フェーズへ進めます。"
      action={
        <Button asChild variant="outline">
          <Link href="/plans">
            計画一覧へ
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>計画情報</CardTitle>
            <CardDescription>会食の基本条件と運営メモを入力します。</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form className="grid gap-5" onSubmit={form.handleSubmit(onSubmit)}>
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>計画名</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 4月度 パートナー会食" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="host"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>主催者</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="主催者を選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {data.hosts.map((host) => (
                              <SelectItem key={host} value={host}>
                                {host}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="area"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>エリア</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="エリアを選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {data.areas.map((area) => (
                              <SelectItem key={area} value={area}>
                                {area}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="scheduledDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>候補日</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>開始時刻</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>予算</FormLabel>
                        <FormControl>
                          <Input placeholder="例: 8,000円 / 人" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="guestCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>参加人数</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={2}
                            max={20}
                            value={field.value}
                            onChange={(event) =>
                              field.onChange(Number(event.target.value))
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="objective"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>目的</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="目的を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {data.objectives.map((objective) => (
                            <SelectItem key={objective} value={objective}>
                              {objective}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        後続の店候補比較と会話設計に使います。
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="focusTag"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>注力ポイント</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 個室 / 会話重視 / 駅近" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="note"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>運営メモ</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={6}
                          placeholder="先方の好みや当日の配慮事項を記入"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" size="lg">
                  <CalendarPlus className="size-4" />
                  計画を保存
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardTitle>入力プレビュー</CardTitle>
            <CardDescription>保存前に運営イメージを確認できます。</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">計画名</p>
              <p className="mt-2 font-semibold">
                {values.title || "計画名を入力してください"}
              </p>
            </div>
            <div className="grid gap-3 rounded-2xl border border-border/70 bg-background/70 p-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">主催者</p>
                <p className="mt-2 font-medium">{values.host || "未設定"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">エリア</p>
                <p className="mt-2 font-medium">{values.area || "未設定"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">日程</p>
                <p className="mt-2 font-medium">
                  {values.scheduledDate || "未設定"} {values.startTime || ""}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">予算 / 人数</p>
                <p className="mt-2 font-medium">
                  {values.budget || "未設定"} ・ {values.guestCount || 0}名
                </p>
              </div>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">目的</p>
              <p className="mt-2 font-medium">{values.objective || "未設定"}</p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-background/70 p-4">
              <p className="text-sm text-muted-foreground">メモ</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {values.note || "メモを入力してください"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageFrame>
  );
}
