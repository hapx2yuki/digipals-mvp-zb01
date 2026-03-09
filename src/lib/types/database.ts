export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      analytics_events: {
        Row: {
          actor_name: string | null;
          created_at: string;
          event_name: string;
          id: string;
          payload: Json;
          plan_id: string | null;
          source: string;
        };
        Insert: {
          actor_name?: string | null;
          created_at?: string;
          event_name: string;
          id?: string;
          payload?: Json;
          plan_id?: string | null;
          source: string;
        };
        Update: {
          actor_name?: string | null;
          created_at?: string;
          event_name?: string;
          id?: string;
          payload?: Json;
          plan_id?: string | null;
          source?: string;
        };
      };
      plan_activities: {
        Row: {
          activity_type: string;
          actor_name: string;
          created_at: string;
          description: string;
          id: string;
          metadata: Json | null;
          plan_id: string | null;
          title: string;
        };
        Insert: {
          activity_type: string;
          actor_name: string;
          created_at?: string;
          description: string;
          id?: string;
          metadata?: Json | null;
          plan_id?: string | null;
          title: string;
        };
        Update: {
          activity_type?: string;
          actor_name?: string;
          created_at?: string;
          description?: string;
          id?: string;
          metadata?: Json | null;
          plan_id?: string | null;
          title?: string;
        };
      };
      plan_availability_consents: {
        Row: {
          channel: string;
          consent_status: string;
          consented_at: string | null;
          created_at: string;
          guest_email: string | null;
          guest_name: string;
          id: string;
          note: string | null;
          plan_id: string;
        };
        Insert: {
          channel: string;
          consent_status: string;
          consented_at?: string | null;
          created_at?: string;
          guest_email?: string | null;
          guest_name: string;
          id?: string;
          note?: string | null;
          plan_id: string;
        };
        Update: {
          channel?: string;
          consent_status?: string;
          consented_at?: string | null;
          created_at?: string;
          guest_email?: string | null;
          guest_name?: string;
          id?: string;
          note?: string | null;
          plan_id?: string;
        };
      };
      plan_availability_responses: {
        Row: {
          candidate_date_id: string;
          created_at: string;
          guest_email: string | null;
          guest_name: string;
          id: string;
          note: string | null;
          plan_id: string;
          responded_at: string;
          response_status: string;
        };
        Insert: {
          candidate_date_id: string;
          created_at?: string;
          guest_email?: string | null;
          guest_name: string;
          id?: string;
          note?: string | null;
          plan_id: string;
          responded_at?: string;
          response_status: string;
        };
        Update: {
          candidate_date_id?: string;
          created_at?: string;
          guest_email?: string | null;
          guest_name?: string;
          id?: string;
          note?: string | null;
          plan_id?: string;
          responded_at?: string;
          response_status?: string;
        };
      };
      plan_candidate_dates: {
        Row: {
          created_at: string;
          end_at: string;
          id: string;
          is_locked: boolean;
          label: string;
          plan_id: string;
          response_deadline_at: string;
          start_at: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          end_at: string;
          id?: string;
          is_locked?: boolean;
          label: string;
          plan_id: string;
          response_deadline_at: string;
          start_at: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          end_at?: string;
          id?: string;
          is_locked?: boolean;
          label?: string;
          plan_id?: string;
          response_deadline_at?: string;
          start_at?: string;
          timezone?: string;
          updated_at?: string;
        };
      };
      plan_memories: {
        Row: {
          attendee_count: number | null;
          created_at: string;
          id: string;
          photo_url: string | null;
          plan_id: string;
          spend_total_jpy: number | null;
          summary: string;
          title: string;
          updated_at: string;
        };
        Insert: {
          attendee_count?: number | null;
          created_at?: string;
          id?: string;
          photo_url?: string | null;
          plan_id: string;
          spend_total_jpy?: number | null;
          summary: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          attendee_count?: number | null;
          created_at?: string;
          id?: string;
          photo_url?: string | null;
          plan_id?: string;
          spend_total_jpy?: number | null;
          summary?: string;
          title?: string;
          updated_at?: string;
        };
      };
      plan_reminders: {
        Row: {
          audience_count: number;
          channel: string;
          created_at: string;
          id: string;
          message: string;
          plan_id: string;
          reminder_type: string;
          scheduled_for: string;
          sent_at: string | null;
          status: string;
          updated_at: string;
        };
        Insert: {
          audience_count?: number;
          channel: string;
          created_at?: string;
          id?: string;
          message: string;
          plan_id: string;
          reminder_type: string;
          scheduled_for: string;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
        };
        Update: {
          audience_count?: number;
          channel?: string;
          created_at?: string;
          id?: string;
          message?: string;
          plan_id?: string;
          reminder_type?: string;
          scheduled_for?: string;
          sent_at?: string | null;
          status?: string;
          updated_at?: string;
        };
      };
      plan_reservations: {
        Row: {
          confirmation_number: string | null;
          confirmed_at: string | null;
          contact_name: string;
          created_at: string;
          deposit_jpy: number;
          expected_spend_jpy: number;
          id: string;
          intent_sent_at: string | null;
          note: string | null;
          plan_id: string;
          status: string;
          updated_at: string;
          venue_id: string;
        };
        Insert: {
          confirmation_number?: string | null;
          confirmed_at?: string | null;
          contact_name: string;
          created_at?: string;
          deposit_jpy?: number;
          expected_spend_jpy: number;
          id?: string;
          intent_sent_at?: string | null;
          note?: string | null;
          plan_id: string;
          status?: string;
          updated_at?: string;
          venue_id: string;
        };
        Update: {
          confirmation_number?: string | null;
          confirmed_at?: string | null;
          contact_name?: string;
          created_at?: string;
          deposit_jpy?: number;
          expected_spend_jpy?: number;
          id?: string;
          intent_sent_at?: string | null;
          note?: string | null;
          plan_id?: string;
          status?: string;
          updated_at?: string;
          venue_id?: string;
        };
      };
      plan_venues: {
        Row: {
          address: string;
          area: string;
          budget_max_jpy: number;
          budget_min_jpy: number;
          capacity_max: number;
          capacity_min: number;
          created_at: string;
          cuisine_category: string;
          drinking_plan_available: boolean;
          id: string;
          name: string;
          nearest_station: string;
          note: string | null;
          plan_id: string;
          private_room_available: boolean;
          rating: number;
          reservation_phone: string | null;
          status: string;
          updated_at: string;
          website_url: string | null;
        };
        Insert: {
          address: string;
          area: string;
          budget_max_jpy: number;
          budget_min_jpy: number;
          capacity_max: number;
          capacity_min: number;
          created_at?: string;
          cuisine_category: string;
          drinking_plan_available?: boolean;
          id?: string;
          name: string;
          nearest_station: string;
          note?: string | null;
          plan_id: string;
          private_room_available?: boolean;
          rating?: number;
          reservation_phone?: string | null;
          status?: string;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          address?: string;
          area?: string;
          budget_max_jpy?: number;
          budget_min_jpy?: number;
          capacity_max?: number;
          capacity_min?: number;
          created_at?: string;
          cuisine_category?: string;
          drinking_plan_available?: boolean;
          id?: string;
          name?: string;
          nearest_station?: string;
          note?: string | null;
          plan_id?: string;
          private_room_available?: boolean;
          rating?: number;
          reservation_phone?: string | null;
          status?: string;
          updated_at?: string;
          website_url?: string | null;
        };
      };
      plans: {
        Row: {
          archived_at: string | null;
          budget_per_person_jpy: number;
          created_at: string;
          current_guest_count: number;
          description: string;
          event_end_at: string | null;
          event_start_at: string | null;
          final_share_token: string | null;
          final_share_url: string | null;
          id: string;
          last_activity_at: string;
          meetup_theme: string;
          neighborhood: string;
          payment_link_url: string | null;
          profile_id: string;
          response_deadline_at: string;
          selected_candidate_date_id: string | null;
          selected_venue_id: string | null;
          share_token: string | null;
          share_url: string | null;
          slug: string;
          status: string;
          target_guest_count: number;
          template_label: string | null;
          title: string;
          updated_at: string;
          visibility: string;
          area: string;
        };
        Insert: {
          archived_at?: string | null;
          area: string;
          budget_per_person_jpy: number;
          created_at?: string;
          current_guest_count?: number;
          description: string;
          event_end_at?: string | null;
          event_start_at?: string | null;
          final_share_token?: string | null;
          final_share_url?: string | null;
          id?: string;
          last_activity_at?: string;
          meetup_theme: string;
          neighborhood: string;
          payment_link_url?: string | null;
          profile_id: string;
          response_deadline_at: string;
          selected_candidate_date_id?: string | null;
          selected_venue_id?: string | null;
          share_token?: string | null;
          share_url?: string | null;
          slug: string;
          status?: string;
          target_guest_count: number;
          template_label?: string | null;
          title: string;
          updated_at?: string;
          visibility?: string;
        };
        Update: {
          archived_at?: string | null;
          area?: string;
          budget_per_person_jpy?: number;
          created_at?: string;
          current_guest_count?: number;
          description?: string;
          event_end_at?: string | null;
          event_start_at?: string | null;
          final_share_token?: string | null;
          final_share_url?: string | null;
          id?: string;
          last_activity_at?: string;
          meetup_theme?: string;
          neighborhood?: string;
          payment_link_url?: string | null;
          profile_id?: string;
          response_deadline_at?: string;
          selected_candidate_date_id?: string | null;
          selected_venue_id?: string | null;
          share_token?: string | null;
          share_url?: string | null;
          slug?: string;
          status?: string;
          target_guest_count?: number;
          template_label?: string | null;
          title?: string;
          updated_at?: string;
          visibility?: string;
        };
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          bio: string;
          created_at: string;
          display_name: string;
          email: string;
          home_area: string;
          id: string;
          preferred_station: string;
          role_title: string;
          team_name: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          bio: string;
          created_at?: string;
          display_name: string;
          email: string;
          home_area: string;
          id?: string;
          preferred_station: string;
          role_title: string;
          team_name: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          bio?: string;
          created_at?: string;
          display_name?: string;
          email?: string;
          home_area?: string;
          id?: string;
          preferred_station?: string;
          role_title?: string;
          team_name?: string;
          updated_at?: string;
        };
      };
      user_settings: {
        Row: {
          created_at: string;
          default_budget_jpy: number;
          default_guest_size: number;
          default_reminder_hours: number[];
          id: string;
          notifications_email: boolean;
          notifications_line: boolean;
          preferred_areas: string[];
          profile_id: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          default_budget_jpy?: number;
          default_guest_size?: number;
          default_reminder_hours?: number[];
          id?: string;
          notifications_email?: boolean;
          notifications_line?: boolean;
          preferred_areas?: string[];
          profile_id: string;
          timezone?: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          default_budget_jpy?: number;
          default_guest_size?: number;
          default_reminder_hours?: number[];
          id?: string;
          notifications_email?: boolean;
          notifications_line?: boolean;
          preferred_areas?: string[];
          profile_id?: string;
          timezone?: string;
          updated_at?: string;
        };
      };
    };
  };
}

type PublicTables = Database["public"]["Tables"];

export type TableName = keyof PublicTables;
export type TableRow<T extends TableName> = PublicTables[T]["Row"];
export type TableInsert<T extends TableName> = PublicTables[T]["Insert"];
export type TableUpdate<T extends TableName> = PublicTables[T]["Update"];
