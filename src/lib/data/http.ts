import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type z } from "zod";

import type { PaginationMeta } from "@/lib/types/digipals";

export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly code = "app_error",
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

function serializeZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
}

function validate<T extends z.ZodTypeAny>(
  schema: T,
  input: unknown,
  message: string,
): z.infer<T> {
  const parsed = schema.safeParse(input);

  if (!parsed.success) {
    throw new AppError(400, message, "validation_error", serializeZodError(parsed.error));
  }

  return parsed.data;
}

export function parseSearchParams<T extends z.ZodTypeAny>(
  request: NextRequest,
  schema: T,
) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  return validate(schema, raw, "クエリパラメータを確認してください。");
}

export async function parseJsonBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
) {
  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    throw new AppError(400, "リクエスト本文の JSON が不正です。", "invalid_json");
  }

  return validate(schema, payload, "入力内容を確認してください。");
}

export async function parseOptionalJsonBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
) {
  const raw = await request.text();

  if (!raw.trim()) {
    return validate(schema, {}, "入力内容を確認してください。");
  }

  let payload: unknown;

  try {
    payload = JSON.parse(raw);
  } catch {
    throw new AppError(400, "リクエスト本文の JSON が不正です。", "invalid_json");
  }

  return validate(schema, payload, "入力内容を確認してください。");
}

export function parseParams<T extends z.ZodTypeAny>(params: unknown, schema: T) {
  return validate(schema, params, "URL パラメータを確認してください。");
}

export function success<T>(data: T, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
    },
    { status },
  );
}

export function successList<T>(items: T[], meta: PaginationMeta, status = 200) {
  return NextResponse.json(
    {
      success: true,
      data: items,
      meta,
    },
    { status },
  );
}

export function handleRouteError(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.status },
    );
  }

  console.error("Unhandled API error", error);

  return NextResponse.json(
    {
      success: false,
      error: {
        code: "internal_server_error",
        message: "サーバー処理で問題が発生しました。",
      },
    },
    { status: 500 },
  );
}
