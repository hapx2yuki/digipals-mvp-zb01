"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  getSettings,
  parseDataSource,
  saveSettings,
} from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
} from "@/components/app/page-ui";

const settingsSchema = z.object({
  notifications: z.boolean(),
  digest: z.boolean(),
  autoShare: z.boolean(),
  defaultArea: z.string().min(1),
  weekStart: z.enum(["月曜", "日曜"]),
  visibility: z.enum(["社内のみ", "関係者のみ"]),
});

type SettingsValues = z.infer<typeof settingsSchema>;

export default function SettingsScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `settings-${source}`,
    loader: () => getSettings(source),
  });
  const form = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      notifications: true,
      digest: true,
      autoShare: false,
      defaultArea: "丸の内",
      weekStart: "月曜",
      visibility: "関係者のみ",
    },
  });

  useEffect(() => {
    if (!data) {
      return;
    }

    form.reset(data);
  }, [data, form]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={1} rows={4} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "設定を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data) {
    return (
      <PageFrame title="設定" description="通知や共有ポリシーなどの運用設定を管理します。">
        <EmptyState
          title="設定データがありません"
          description="設定の初期値を取得できなかったため、画面を表示できません。"
          primaryAction={<Button onClick={retry}>再読み込み</Button>}
        />
      </PageFrame>
    );
  }

  const onSubmit = async (values: SettingsValues) => {
    const request = saveSettings(values, source);
    toast.promise(request, {
      loading: "設定を保存しています...",
      success: (result) => result.message,
      error: (settingsError) =>
        settingsError instanceof Error
          ? settingsError.message
          : "設定の保存に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="設定"
      description="通知、共有範囲、標準エリアなど会食運営の基準を整えます。"
      action={
        <Button asChild variant="outline">
          <Link href="/settings/profile">
            プロフィールへ
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      }
    >
      <Card className="border-border/70 bg-card/90 shadow-sm">
        <CardHeader>
          <CardTitle>運用設定</CardTitle>
          <CardDescription>日々の会食オペレーションに影響する共通設定です。</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="grid gap-5" onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                control={form.control}
                name="notifications"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-4">
                    <div>
                      <FormLabel>通知を受け取る</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        会食計画の更新と回答リマインドを通知します。
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="digest"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-4">
                    <div>
                      <FormLabel>日次ダイジェスト</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        その日の更新をまとめて確認できます。
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="autoShare"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 p-4">
                    <div>
                      <FormLabel>共有文面の自動下書き</FormLabel>
                      <p className="text-sm text-muted-foreground">
                        店候補が決まったタイミングで共有文面を先に用意します。
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="grid gap-5 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="defaultArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>標準エリア</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="エリアを選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["丸の内", "渋谷", "恵比寿", "銀座", "新宿"].map((area) => (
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

                <FormField
                  control={form.control}
                  name="weekStart"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>週の開始日</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="開始日" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="月曜">月曜</SelectItem>
                          <SelectItem value="日曜">日曜</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="visibility"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>共有範囲</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="共有範囲" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="社内のみ">社内のみ</SelectItem>
                          <SelectItem value="関係者のみ">関係者のみ</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" size="lg">
                設定を保存
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </PageFrame>
  );
}
