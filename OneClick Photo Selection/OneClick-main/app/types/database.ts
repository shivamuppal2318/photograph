export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          operationName?: string
          query?: string
          variables?: Json
          extensions?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      album_access: {
        Row: {
          album_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          album_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          album_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "album_access_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "album_access_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      album_expiry_reminders: {
        Row: {
          album_id: string
          created_at: string
          id: string
          reminder_number: number
        }
        Insert: {
          album_id: string
          created_at?: string
          id?: string
          reminder_number: number
        }
        Update: {
          album_id?: string
          created_at?: string
          id?: string
          reminder_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "album_expiry_reminders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "album_expiry_reminders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      albums: {
        Row: {
          access_code: string
          cover_image_id: string | null
          created_at: string
          customer_id: string
          download_enabled: boolean
          id: string
          name: string
          owner_id: string
          selection_enabled: boolean
          selection_status: Database["public"]["Enums"]["selection_status"]
        }
        Insert: {
          access_code?: string
          cover_image_id?: string | null
          created_at?: string
          customer_id: string
          download_enabled?: boolean
          id?: string
          name: string
          owner_id?: string
          selection_enabled?: boolean
          selection_status?: Database["public"]["Enums"]["selection_status"]
        }
        Update: {
          access_code?: string
          cover_image_id?: string | null
          created_at?: string
          customer_id?: string
          download_enabled?: boolean
          id?: string
          name?: string
          owner_id?: string
          selection_enabled?: boolean
          selection_status?: Database["public"]["Enums"]["selection_status"]
        }
        Relationships: [
          {
            foreignKeyName: "albums_cover_image_id_fkey"
            columns: ["cover_image_id"]
            isOneToOne: false
            referencedRelation: "photos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "albums_cover_image_id_fkey"
            columns: ["cover_image_id"]
            isOneToOne: false
            referencedRelation: "photos_view"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "albums_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "albums_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers_view"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          created_at: string | null
          email: string
          id: string
          name: string
          owner_id: string
          phone: string
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          name: string
          owner_id?: string
          phone: string
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          name?: string
          owner_id?: string
          phone?: string
        }
        Relationships: []
      }
      flipbooks: {
        Row: {
          album_id: string
          bucket_name: string
          created_at: string
          id: string
          name: string
          object_id: string
          storage_path: string
        }
        Insert: {
          album_id: string
          bucket_name?: string
          created_at?: string
          id?: string
          name: string
          object_id: string
          storage_path: string
        }
        Update: {
          album_id?: string
          bucket_name?: string
          created_at?: string
          id?: string
          name?: string
          object_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "flipbooks_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flipbooks_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      folders: {
        Row: {
          album_id: string
          created_at: string
          id: string
          name: string
        }
        Insert: {
          album_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          album_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "folders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      oneclick_requests: {
        Row: {
          created_at: string
          id: string
          oneclick_id: string
          status: Database["public"]["Enums"]["req_status"]
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          oneclick_id: string
          status?: Database["public"]["Enums"]["req_status"]
          updated_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          oneclick_id?: string
          status?: Database["public"]["Enums"]["req_status"]
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      permissions: {
        Row: {
          description: string | null
          id: string
          name: string
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      photos: {
        Row: {
          bucket_name: string
          created_at: string
          filename: string
          folder_id: string
          id: string
          object_id: string
          selected: boolean
          storage_path: string
        }
        Insert: {
          bucket_name?: string
          created_at?: string
          filename: string
          folder_id: string
          id?: string
          object_id: string
          selected?: boolean
          storage_path: string
        }
        Update: {
          bucket_name?: string
          created_at?: string
          filename?: string
          folder_id?: string
          id?: string
          object_id?: string
          selected?: boolean
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "photos_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photos_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders_view"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          album_validity: number
          created_at: string | null
          id: string
          max_albums: number
          max_flipbooks_per_album: number
          max_photos_per_album: number
          max_storage: number
          name: string
          tier: number
        }
        Insert: {
          album_validity: number
          created_at?: string | null
          id?: string
          max_albums: number
          max_flipbooks_per_album: number
          max_photos_per_album: number
          max_storage: number
          name: string
          tier: number
        }
        Update: {
          album_validity?: number
          created_at?: string | null
          id?: string
          max_albums?: number
          max_flipbooks_per_album?: number
          max_photos_per_album?: number
          max_storage?: number
          name?: string
          tier?: number
        }
        Relationships: []
      }
      pricing_options: {
        Row: {
          created_at: string | null
          id: string
          period: Database["public"]["Enums"]["billing_period"] | null
          plan_id: string
          price: number | null
          razorpay_plan_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          period?: Database["public"]["Enums"]["billing_period"] | null
          plan_id: string
          price?: number | null
          razorpay_plan_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          period?: Database["public"]["Enums"]["billing_period"] | null
          plan_id?: string
          price?: number | null
          razorpay_plan_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pricing_options_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pricing_options_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscriptions_view"
            referencedColumns: ["plan_id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          phone: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          phone?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          id: string
          permission_id: string
          role_id: string
        }
        Insert: {
          id?: string
          permission_id: string
          role_id: string
        }
        Update: {
          id?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          description: string | null
          id: string
          name: string
        }
        Insert: {
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      subscription_expiry_reminders: {
        Row: {
          created_at: string
          id: string
          reminder_number: number
          subscription_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          reminder_number: number
          subscription_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reminder_number?: number
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_expiry_reminders_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_expiry_reminders_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions_view"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          downgrade_pricing_option_id: string | null
          downgrade_razorpay_subscription_id: string | null
          end_date: string | null
          has_scheduled_downgrade: boolean
          id: string
          pricing_option_id: string
          razorpay_subscription_id: string | null
          start_date: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          downgrade_pricing_option_id?: string | null
          downgrade_razorpay_subscription_id?: string | null
          end_date?: string | null
          has_scheduled_downgrade?: boolean
          id?: string
          pricing_option_id: string
          razorpay_subscription_id?: string | null
          start_date?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          downgrade_pricing_option_id?: string | null
          downgrade_razorpay_subscription_id?: string | null
          end_date?: string | null
          has_scheduled_downgrade?: boolean
          id?: string
          pricing_option_id?: string
          razorpay_subscription_id?: string | null
          start_date?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_downgrade_pricing_option_id_fkey"
            columns: ["downgrade_pricing_option_id"]
            isOneToOne: false
            referencedRelation: "pricing_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_downgrade_pricing_option_id_fkey"
            columns: ["downgrade_pricing_option_id"]
            isOneToOne: false
            referencedRelation: "subscriptions_view"
            referencedColumns: ["pricing_option_id"]
          },
          {
            foreignKeyName: "subscriptions_pricing_option_id_fkey"
            columns: ["pricing_option_id"]
            isOneToOne: false
            referencedRelation: "pricing_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_pricing_option_id_fkey"
            columns: ["pricing_option_id"]
            isOneToOne: false
            referencedRelation: "subscriptions_view"
            referencedColumns: ["pricing_option_id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role_id: string
          user_id: string
        }
        Insert: {
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      albums_view: {
        Row: {
          access_code: string | null
          cover_image_bucket: string | null
          cover_image_path: string | null
          created_at: string | null
          customer_email: string | null
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          deletion_date: string | null
          download_enabled: boolean | null
          flipbooks_count: number | null
          folders_count: number | null
          id: string | null
          max_flipbooks: number | null
          max_photos: number | null
          name: string | null
          owner_email: string | null
          owner_id: string | null
          owner_name: string | null
          owner_phone: string | null
          photos_count: number | null
          selected_photos_count: number | null
          selection_enabled: boolean | null
          selection_status:
            | Database["public"]["Enums"]["selection_status"]
            | null
          storage_used: number | null
        }
        Relationships: [
          {
            foreignKeyName: "albums_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "albums_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers_view"
            referencedColumns: ["id"]
          },
        ]
      }
      customers_view: {
        Row: {
          albums_count: number | null
          created_at: string | null
          email: string | null
          flipbooks_count: number | null
          folders_count: number | null
          id: string | null
          name: string | null
          owner_id: string | null
          phone: string | null
          photos_count: number | null
          selected_photos_count: number | null
          storage_used: number | null
        }
        Relationships: []
      }
      dashboard_stats: {
        Row: {
          active_subscriptions: number | null
          free_plan_count: number | null
          labs_count: number | null
          paid_subscriptions: number | null
          pending_oneclick_requests: number | null
          photographers_count: number | null
          pro_plan_count: number | null
          pro_plus_plan_count: number | null
          revenue: number | null
          total_albums: number | null
          total_customers: number | null
          total_flipbooks: number | null
          total_photos: number | null
          total_selected_photos: number | null
          total_storage_used: number | null
          total_users: number | null
        }
        Relationships: []
      }
      flipbooks_view: {
        Row: {
          album_id: string | null
          album_name: string | null
          bucket_name: string | null
          created_at: string | null
          id: string | null
          name: string | null
          object_id: string | null
          storage_path: string | null
          storage_used: number | null
        }
        Relationships: [
          {
            foreignKeyName: "flipbooks_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "flipbooks_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      folders_view: {
        Row: {
          album_created_at: string | null
          album_id: string | null
          album_name: string | null
          id: string | null
          name: string | null
          photos_count: number | null
          selected_photos_count: number | null
          storage_used: number | null
        }
        Relationships: [
          {
            foreignKeyName: "folders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "folders_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums_view"
            referencedColumns: ["id"]
          },
        ]
      }
      oneclick_requests_view: {
        Row: {
          created_at: string | null
          display_name: string | null
          email: string | null
          id: string | null
          oneclick_id: string | null
          phone: string | null
          status: Database["public"]["Enums"]["req_status"] | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: []
      }
      photos_view: {
        Row: {
          bucket_name: string | null
          created_at: string | null
          filename: string | null
          folder_id: string | null
          id: string | null
          object_id: string | null
          selected: boolean | null
          storage_path: string | null
          storage_used: number | null
        }
        Relationships: [
          {
            foreignKeyName: "photos_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photos_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "folders_view"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles_view: {
        Row: {
          albums_count: number | null
          created_at: string | null
          customers_count: number | null
          display_name: string | null
          email: string | null
          flipbooks_count: number | null
          folders_count: number | null
          oneclick_id: string | null
          phone: string | null
          photos_count: number | null
          role: string | null
          selected_photos_count: number | null
          storage_used: number | null
          user_id: string | null
        }
        Relationships: []
      }
      subscriptions_view: {
        Row: {
          album_validity: number | null
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          downgrade_pricing_option_id: string | null
          downgrade_razorpay_subscription_id: string | null
          end_date: string | null
          has_scheduled_downgrade: boolean | null
          id: string | null
          max_albums: number | null
          max_flipbooks_per_album: number | null
          max_photos_per_album: number | null
          max_storage: number | null
          period: Database["public"]["Enums"]["billing_period"] | null
          plan_id: string | null
          plan_name: string | null
          plan_tier: number | null
          price: number | null
          pricing_option_id: string | null
          razorpay_plan_id: string | null
          razorpay_subscription_id: string | null
          start_date: string | null
          user_email: string | null
          user_id: string | null
          user_name: string | null
          user_phone: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_downgrade_pricing_option_id_fkey"
            columns: ["downgrade_pricing_option_id"]
            isOneToOne: false
            referencedRelation: "pricing_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_downgrade_pricing_option_id_fkey"
            columns: ["downgrade_pricing_option_id"]
            isOneToOne: false
            referencedRelation: "subscriptions_view"
            referencedColumns: ["pricing_option_id"]
          },
        ]
      }
    }
    Functions: {
      authorize: {
        Args: {
          required_permission: string
        }
        Returns: boolean
      }
      clean_expired_albums: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      clean_expired_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      custom_access_token_hook: {
        Args: {
          event: Json
        }
        Returns: Json
      }
      has_album_access: {
        Args: {
          p_album_id: string
        }
        Returns: boolean
      }
      set_storage_object_owner: {
        Args: {
          object_id: string
          owner_id: string
        }
        Returns: undefined
      }
      verify_album_access: {
        Args: {
          p_album_id: string
          p_access_code: string
        }
        Returns: boolean
      }
    }
    Enums: {
      billing_period: "monthly" | "yearly"
      req_status: "pending" | "approved" | "rejected"
      selection_status: "pending" | "complete"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
