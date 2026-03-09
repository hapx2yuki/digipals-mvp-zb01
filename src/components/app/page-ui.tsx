"use client";

import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Sparkles,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type PageFrameProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
  children: React.ReactNode;
};

type MetricCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  delta: string;
  note: string;
};

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
};

type PageErrorStateProps = {
  description: string;
  onRetry: () => void;
};

type PaginationBarProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function PageFrame({
  title,
  description,
  action,
  children,
}: PageFrameProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 pb-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <h1 className="display-face text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

export function MetricCard({
  icon: Icon,
  label,
  value,
  delta,
  note,
}: MetricCardProps) {
  return (
    <Card className="border-border/70 bg-card/90 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <CardDescription>{label}</CardDescription>
          <CardTitle className="text-2xl font-semibold">{value}</CardTitle>
        </div>
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-3 text-sm">
        <Badge variant="secondary" className="rounded-full px-2.5">
          {delta}
        </Badge>
        <p className="text-right text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  primaryAction,
  secondaryAction,
}: EmptyStateProps) {
  return (
    <Card className="border-dashed border-border/80 bg-card/75 shadow-none">
      <CardContent className="flex flex-col items-center gap-5 px-6 py-14 text-center">
        <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-7" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="max-w-xl text-sm leading-7 text-muted-foreground">
            {description}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {primaryAction}
          {secondaryAction}
        </div>
      </CardContent>
    </Card>
  );
}

export function PageErrorState({
  description,
  onRetry,
}: PageErrorStateProps) {
  return (
    <Card className="border-border/70 bg-card/90">
      <CardContent className="space-y-5 px-6 py-6">
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertTitle>読み込みに失敗しました</AlertTitle>
          <AlertDescription>{description}</AlertDescription>
        </Alert>
        <Button onClick={onRetry}>再読み込み</Button>
      </CardContent>
    </Card>
  );
}

export function PageSkeleton({
  cards = 4,
  rows = 4,
  withToolbar = true,
}: {
  cards?: number;
  rows?: number;
  withToolbar?: boolean;
}) {
  return (
    <section className="space-y-6">
      <div className="space-y-4 pb-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-5 w-full max-w-3xl" />
      </div>
      {withToolbar ? (
        <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/90 px-6 py-6 shadow-sm md:grid-cols-4">
          <Skeleton className="h-10 rounded-xl md:col-span-2" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
      ) : null}
      <div className={`grid gap-4 ${cards > 2 ? "xl:grid-cols-4 md:grid-cols-2" : "xl:grid-cols-2"}`}>
        {Array.from({ length: cards }).map((_, index) => (
          <Card key={index} className="border-border/70 bg-card/90">
            <CardHeader className="space-y-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-9 w-36" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border/70 bg-card/90">
        <CardContent className="space-y-4 px-6 py-6">
          {Array.from({ length: rows }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </section>
  );
}

export function PaginationBar({
  page,
  totalPages,
  onPageChange,
}: PaginationBarProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/90 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">
        {page} / {totalPages} ページ
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
          前へ
        </Button>
        {pageNumbers.map((pageNumber) => (
          <Button
            key={pageNumber}
            variant={pageNumber === page ? "default" : "outline"}
            size="sm"
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          次へ
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export function SectionSparkle({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-primary/10 bg-primary/5 px-4 py-4">
      <div className="mt-0.5 flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Sparkles className="size-4" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
