import type { SupabaseClient } from "@supabase/supabase-js";

import { getDemoStore } from "@/lib/data/demo-store";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { TableInsert, TableName, TableRow, TableUpdate } from "@/lib/types/database";
import type { DigipalsSnapshot, ProviderResult } from "@/lib/types/digipals";

type SnapshotKey = keyof DigipalsSnapshot;

const TABLE_MAP: Record<SnapshotKey, TableName> = {
  profiles: "profiles",
  settings: "user_settings",
  plans: "plans",
  candidateDates: "plan_candidate_dates",
  availabilityConsents: "plan_availability_consents",
  availabilityResponses: "plan_availability_responses",
  venues: "plan_venues",
  reservations: "plan_reservations",
  reminders: "plan_reminders",
  memories: "plan_memories",
  activities: "plan_activities",
  analyticsEvents: "analytics_events",
};

export interface DataProvider {
  getSnapshot(): Promise<ProviderResult<DigipalsSnapshot>>;
  insertRow<T extends TableName>(
    table: T,
    row: TableInsert<T>,
  ): Promise<ProviderResult<TableRow<T>>>;
  updateRow<T extends TableName>(
    table: T,
    id: string,
    patch: TableUpdate<T>,
  ): Promise<ProviderResult<TableRow<T> | null>>;
  deleteRow<T extends TableName>(
    table: T,
    id: string,
  ): Promise<ProviderResult<boolean>>;
}

class DemoProvider implements DataProvider {
  async getSnapshot(): Promise<ProviderResult<DigipalsSnapshot>> {
    return {
      data: getDemoStore(),
      mode: "demo",
    };
  }

  async insertRow<T extends TableName>(
    table: T,
    row: TableInsert<T>,
  ): Promise<ProviderResult<TableRow<T>>> {
    const store = getDemoStore();
    const key = this.getSnapshotKey(table);
    const inserted = row as TableRow<T>;

    (store[key] as TableRow<T>[]).push(inserted);

    return {
      data: inserted,
      mode: "demo",
    };
  }

  async updateRow<T extends TableName>(
    table: T,
    id: string,
    patch: TableUpdate<T>,
  ): Promise<ProviderResult<TableRow<T> | null>> {
    const store = getDemoStore();
    const key = this.getSnapshotKey(table);
    const rows = store[key] as TableRow<T>[];
    const index = rows.findIndex((row) => row.id === id);

    if (index === -1) {
      return {
        data: null,
        mode: "demo",
      };
    }

    const nextValue = { ...rows[index], ...patch } as TableRow<T>;
    rows[index] = nextValue;

    return {
      data: nextValue,
      mode: "demo",
    };
  }

  async deleteRow<T extends TableName>(
    table: T,
    id: string,
  ): Promise<ProviderResult<boolean>> {
    const store = getDemoStore();
    const key = this.getSnapshotKey(table);
    const rows = store[key] as TableRow<T>[];
    const index = rows.findIndex((row) => row.id === id);

    if (index === -1) {
      return {
        data: false,
        mode: "demo",
      };
    }

    rows.splice(index, 1);

    return {
      data: true,
      mode: "demo",
    };
  }

  private getSnapshotKey(table: TableName) {
    return (Object.keys(TABLE_MAP) as SnapshotKey[]).find(
      (key) => TABLE_MAP[key] === table,
    ) as SnapshotKey;
  }
}

class SupabaseProvider implements DataProvider {
  constructor(
    private readonly client: SupabaseClient,
    private readonly fallback: DemoProvider,
  ) {}

  async getSnapshot(): Promise<ProviderResult<DigipalsSnapshot>> {
    try {
      const keys = Object.keys(TABLE_MAP) as SnapshotKey[];
      const entries = await Promise.all(
        keys.map(async (key) => [key, await this.fetchTable(key)] as const),
      );

      return {
        data: Object.fromEntries(entries) as unknown as DigipalsSnapshot,
        mode: "supabase",
      };
    } catch (error) {
      console.error("Supabase snapshot fetch failed; using demo store.", error);
      return this.fallback.getSnapshot();
    }
  }

  async insertRow<T extends TableName>(
    table: T,
    row: TableInsert<T>,
  ): Promise<ProviderResult<TableRow<T>>> {
    try {
      const { data, error } = await this.from(table)
        .insert(row as never)
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return {
        data: data as TableRow<T>,
        mode: "supabase",
      };
    } catch (error) {
      console.error(`Supabase insert failed for ${table}; using demo store.`, error);
      return this.fallback.insertRow(table, row);
    }
  }

  async updateRow<T extends TableName>(
    table: T,
    id: string,
    patch: TableUpdate<T>,
  ): Promise<ProviderResult<TableRow<T> | null>> {
    try {
      const { data, error } = await this.from(table)
        .update(patch as never)
        .eq("id", id)
        .select("*")
        .maybeSingle();

      if (error) {
        throw error;
      }

      return {
        data: (data as TableRow<T> | null) ?? null,
        mode: "supabase",
      };
    } catch (error) {
      console.error(`Supabase update failed for ${table}; using demo store.`, error);
      return this.fallback.updateRow(table, id, patch);
    }
  }

  async deleteRow<T extends TableName>(
    table: T,
    id: string,
  ): Promise<ProviderResult<boolean>> {
    try {
      const { error, count } = await this.from(table)
        .delete({ count: "exact" })
        .eq("id", id);

      if (error) {
        throw error;
      }

      return {
        data: (count ?? 0) > 0,
        mode: "supabase",
      };
    } catch (error) {
      console.error(`Supabase delete failed for ${table}; using demo store.`, error);
      return this.fallback.deleteRow(table, id);
    }
  }

  private async fetchTable<K extends SnapshotKey>(
    key: K,
  ): Promise<DigipalsSnapshot[K]> {
    const table = TABLE_MAP[key];
    const { data, error } = await this.from(table)
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []) as unknown as DigipalsSnapshot[K];
  }

  private from<T extends TableName>(table: T) {
    return this.client.from(table);
  }
}

const demoProvider = new DemoProvider();

export function getDataProvider(): DataProvider {
  const client = getSupabaseServerClient();

  if (!client) {
    return demoProvider;
  }

  return new SupabaseProvider(client, demoProvider);
}
