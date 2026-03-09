"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Share2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  formatLongDate,
  getReservation,
  parseDataSource,
  shareReservation,
} from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
} from "@/components/app/page-ui";

const reservationSchema = z.object({
  audience: z.string().min(1, "送信先を選択してください。"),
  message: z.string().min(20, "共有文面は20文字以上で入力してください。"),
});

type ReservationFormValues = z.infer<typeof reservationSchema>;

export default function ReservationScreen() {
  const params = useParams<{ planId: string }>();
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const planId = params.planId;
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `reservation-${planId}-${source}`,
    loader: () => getReservation(planId, source),
  });
  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      audience: "",
      message: "",
    },
  });

  useEffect(() => {
    if (!data) {
      return;
    }

    form.reset({
      audience: data.shareTargets[0] ?? "",
      message: data.draftMessage,
    });
  }, [data, form]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={2} rows={4} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "予約・共有画面を読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data || !data.venue) {
    return (
      <PageFrame
        title="予約・共有"
        description="予約に回す店候補と、参加者への共有文面をまとめて管理します。"
      >
        <EmptyState
          title="予約に回せる店候補がありません"
          description="先に店候補を選ぶと、ここで共有文面と予約チェックを進められます。"
          primaryAction={
            <Button asChild>
              <Link href="/venues">店候補を見る</Link>
            </Button>
          }
          secondaryAction={
            <Button asChild variant="outline">
              <Link href={`/plans/${planId}`}>計画詳細へ戻る</Link>
            </Button>
          }
        />
      </PageFrame>
    );
  }

  const onSubmit = async (values: ReservationFormValues) => {
    const request = shareReservation(planId, values, source);
    toast.promise(request, {
      loading: "共有メッセージを送信しています...",
      success: (result) => result.message,
      error: (shareError) =>
        shareError instanceof Error
          ? shareError.message
          : "共有メッセージの送信に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="予約・共有"
      description={`${data.plan.title} の予約進行と参加者への共有文面をこの画面で完結できます。`}
      action={
        <Button asChild variant="outline">
          <Link href={`/plans/${planId}`}>計画詳細へ戻る</Link>
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>会食日</CardDescription>
            <CardTitle>{formatLongDate(data.plan.scheduledDate)}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {data.plan.area} ・ {data.plan.guestCount}名 ・ {data.plan.budget}
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>予約対象</CardDescription>
            <CardTitle>{data.venue.name}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {data.venue.area} ・ {data.venue.category} ・ 徒歩{data.venue.travelMinutes}分
          </CardContent>
        </Card>
        <Card className="border-border/70 bg-card/90 shadow-sm">
          <CardHeader>
            <CardDescription>現在の状態</CardDescription>
            <CardTitle>{data.status}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            共有と予約準備の進み具合をここで確認します。
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="share" className="gap-4">
        <TabsList variant="line">
          <TabsTrigger value="share">共有文面</TabsTrigger>
          <TabsTrigger value="checklist">予約チェック</TabsTrigger>
        </TabsList>
        <TabsContent value="share">
          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>共有文面を送る</CardTitle>
              <CardDescription>参加者や関係者へ送る文面を整えます。</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form className="grid gap-5" onSubmit={form.handleSubmit(onSubmit)}>
                  <FormField
                    control={form.control}
                    name="audience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>送信先</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="送信先を選択" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {data.shareTargets.map((target) => (
                              <SelectItem key={target} value={target}>
                                {target}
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
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>共有文面</FormLabel>
                        <FormControl>
                          <Textarea rows={8} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="lg">
                    <Share2 className="size-4" />
                    共有メッセージを送信
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="checklist">
          <Card className="border-border/70 bg-card/90 shadow-sm">
            <CardHeader>
              <CardTitle>予約前チェック</CardTitle>
              <CardDescription>抜け漏れを減らすための確認項目です。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.checklist.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-border/70 bg-background/70 px-4 py-4 text-sm"
                >
                  {item}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageFrame>
  );
}
