"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProfile, parseDataSource, saveProfile } from "@/lib/ui/digipals-data";
import { useRuntimeQuery } from "@/hooks/use-runtime-query";
import {
  EmptyState,
  PageErrorState,
  PageFrame,
  PageSkeleton,
} from "@/components/app/page-ui";

const profileSchema = z.object({
  name: z.string().min(1, "氏名を入力してください。"),
  role: z.string().min(1, "役割を入力してください。"),
  team: z.string().min(1, "チームを入力してください。"),
  email: z.string().email("メールアドレスを入力してください。"),
  phone: z.string().min(8, "電話番号を入力してください。"),
  homeArea: z.string().min(1, "拠点エリアを選択してください。"),
  favoriteCuisine: z.string().min(1, "好みを選択してください。"),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfileScreen() {
  const searchParams = useSearchParams();
  const source = parseDataSource(searchParams.get("source"));
  const { status, data, error, retry } = useRuntimeQuery({
    queryKey: `profile-${source}`,
    loader: () => getProfile(source),
  });
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      role: "",
      team: "",
      email: "",
      phone: "",
      homeArea: "",
      favoriteCuisine: "",
    },
  });

  useEffect(() => {
    if (!data) {
      return;
    }

    form.reset(data);
  }, [data, form]);

  if (status === "default" || status === "loading") {
    return <PageSkeleton cards={1} rows={5} withToolbar={false} />;
  }

  if (status === "error") {
    return <PageErrorState description={error ?? "プロフィールを読み込めませんでした。"} onRetry={retry} />;
  }

  if (!data) {
    return (
      <PageFrame title="プロフィール" description="主催者プロフィールと個人設定を管理します。">
        <EmptyState
          title="プロフィール情報がありません"
          description="プロフィールの初期情報を取得できなかったため、編集画面を表示できません。"
          primaryAction={<Button onClick={retry}>再読み込み</Button>}
        />
      </PageFrame>
    );
  }

  const onSubmit = async (values: ProfileValues) => {
    const request = saveProfile(values, source);
    toast.promise(request, {
      loading: "プロフィールを保存しています...",
      success: (result) => result.message,
      error: (profileError) =>
        profileError instanceof Error
          ? profileError.message
          : "プロフィールの保存に失敗しました。",
    });
    await request;
  };

  return (
    <PageFrame
      title="プロフィール"
      description="会食の主催者として使う表示名、連絡先、よく使う条件を整えます。"
      action={
        <Button asChild variant="outline">
          <Link href="/settings">
            <ArrowLeft className="size-4" />
            設定へ戻る
          </Link>
        </Button>
      }
    >
      <Card className="border-border/70 bg-card/90 shadow-sm">
        <CardHeader>
          <CardTitle>基本プロフィール</CardTitle>
          <CardDescription>連絡先と会食運営に使う基本情報です。</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="grid gap-5" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>氏名</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>役割</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="team"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>チーム</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>メールアドレス</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>電話番号</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="homeArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>拠点エリア</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="拠点エリア" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["渋谷", "丸の内", "銀座", "恵比寿", "新宿"].map((area) => (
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
                  name="favoriteCuisine"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>好みのジャンル</FormLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="好みのジャンル" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {["和食", "ビストロ", "イタリアン", "海鮮", "焼鳥"].map((cuisine) => (
                            <SelectItem key={cuisine} value={cuisine}>
                              {cuisine}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button type="submit" size="lg">
                プロフィールを保存
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </PageFrame>
  );
}
