export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["admin_role_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["admin_role_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["admin_role_type"]
          user_id?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          parent_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_options: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          price: number
          type: Database["public"]["Enums"]["delivery_type"]
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          price?: number
          type: Database["public"]["Enums"]["delivery_type"]
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          price?: number
          type?: Database["public"]["Enums"]["delivery_type"]
        }
        Relationships: []
      }
      merchant_locations: {
        Row: {
          address: string
          city: string | null
          created_at: string
          id: string
          is_active: boolean
          merchant_id: string
          name: string
          notes: string | null
          opening_hours: string | null
          phone: string | null
          postcode: string | null
          updated_at: string
        }
        Insert: {
          address: string
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          merchant_id: string
          name: string
          notes?: string | null
          opening_hours?: string | null
          phone?: string | null
          postcode?: string | null
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          merchant_id?: string
          name?: string
          notes?: string | null
          opening_hours?: string | null
          phone?: string | null
          postcode?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_merchant"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_merchant"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "public_merchant_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          product_id: string
          quantity: number
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          access_token: string | null
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string
          customer_whatsapp: string | null
          delivery_address: string | null
          delivery_fee: number
          delivery_option_id: string
          id: string
          notes: string | null
          payment_id: string | null
          payment_status: string
          status: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          access_token?: string | null
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone: string
          customer_whatsapp?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_option_id: string
          id?: string
          notes?: string | null
          payment_id?: string | null
          payment_status?: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal: number
          total: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          access_token?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          customer_whatsapp?: string | null
          delivery_address?: string | null
          delivery_fee?: number
          delivery_option_id?: string
          id?: string
          notes?: string | null
          payment_id?: string | null
          payment_status?: string
          status?: Database["public"]["Enums"]["order_status"]
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_delivery_option_id_fkey"
            columns: ["delivery_option_id"]
            isOneToOne: false
            referencedRelation: "delivery_options"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category_id: string | null
          certifications: string | null
          click_collect_available: boolean | null
          collection_location: string | null
          created_at: string
          delivery_available: boolean | null
          delivery_fee: number | null
          delivery_time: string | null
          description: string | null
          dimensions: string | null
          discount_price: number | null
          ean: string | null
          finish_color: string | null
          handling_time: string | null
          id: string
          image_url: string | null
          is_active: boolean
          key_features: string | null
          location_id: string | null
          material_type: string | null
          merchant_id: string | null
          min_order_quantity: number | null
          name: string
          origin_country: string | null
          price: number
          return_policy: string | null
          safety_notes: string | null
          short_description: string | null
          sku: string | null
          stock_quantity: number
          tags: string | null
          technical_specs: string | null
          updated_at: string
          vat_included: boolean | null
          warranty_info: string | null
          weight: string | null
        }
        Insert: {
          brand?: string | null
          category_id?: string | null
          certifications?: string | null
          click_collect_available?: boolean | null
          collection_location?: string | null
          created_at?: string
          delivery_available?: boolean | null
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          dimensions?: string | null
          discount_price?: number | null
          ean?: string | null
          finish_color?: string | null
          handling_time?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          key_features?: string | null
          location_id?: string | null
          material_type?: string | null
          merchant_id?: string | null
          min_order_quantity?: number | null
          name: string
          origin_country?: string | null
          price: number
          return_policy?: string | null
          safety_notes?: string | null
          short_description?: string | null
          sku?: string | null
          stock_quantity?: number
          tags?: string | null
          technical_specs?: string | null
          updated_at?: string
          vat_included?: boolean | null
          warranty_info?: string | null
          weight?: string | null
        }
        Update: {
          brand?: string | null
          category_id?: string | null
          certifications?: string | null
          click_collect_available?: boolean | null
          collection_location?: string | null
          created_at?: string
          delivery_available?: boolean | null
          delivery_fee?: number | null
          delivery_time?: string | null
          description?: string | null
          dimensions?: string | null
          discount_price?: number | null
          ean?: string | null
          finish_color?: string | null
          handling_time?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          key_features?: string | null
          location_id?: string | null
          material_type?: string | null
          merchant_id?: string | null
          min_order_quantity?: number | null
          name?: string
          origin_country?: string | null
          price?: number
          return_policy?: string | null
          safety_notes?: string | null
          short_description?: string | null
          sku?: string | null
          stock_quantity?: number
          tags?: string | null
          technical_specs?: string | null
          updated_at?: string
          vat_included?: boolean | null
          warranty_info?: string | null
          weight?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "merchant_locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "products_merchant_id_fkey"
            columns: ["merchant_id"]
            isOneToOne: false
            referencedRelation: "public_merchant_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          business_name: string | null
          city: string | null
          company_email: string | null
          company_registration_number: string | null
          country: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_merchant: boolean
          merchant_approved: boolean
          phone: string | null
          postcode: string | null
          updated_at: string
          user_id: string
          vat_number: string | null
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          business_name?: string | null
          city?: string | null
          company_email?: string | null
          company_registration_number?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_merchant?: boolean
          merchant_approved?: boolean
          phone?: string | null
          postcode?: string | null
          updated_at?: string
          user_id: string
          vat_number?: string | null
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          business_name?: string | null
          city?: string | null
          company_email?: string | null
          company_registration_number?: string | null
          country?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_merchant?: boolean
          merchant_approved?: boolean
          phone?: string | null
          postcode?: string | null
          updated_at?: string
          user_id?: string
          vat_number?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          product_id: string
          rating: number
          updated_at: string
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          product_id: string
          rating: number
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          product_id?: string
          rating?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_merchant_profiles: {
        Row: {
          business_name: string | null
          city: string | null
          country: string | null
          created_at: string | null
          id: string | null
          is_merchant: boolean | null
          merchant_approved: boolean | null
          user_id: string | null
        }
        Insert: {
          business_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string | null
          is_merchant?: boolean | null
          merchant_approved?: boolean | null
          user_id?: string | null
        }
        Update: {
          business_name?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string | null
          is_merchant?: boolean | null
          merchant_approved?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      auto_approve_merchant: {
        Args: { user_uuid: string }
        Returns: undefined
      }
      is_merchant_for_order: {
        Args: { order_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_merchant_for_order_item: {
        Args: { item_uuid: string; user_uuid: string }
        Returns: boolean
      }
      is_super_admin: {
        Args: { user_uuid?: string }
        Returns: boolean
      }
    }
    Enums: {
      admin_role_type:
        | "full_admin"
        | "product_manager"
        | "support"
        | "super_admin"
      delivery_type: "collection" | "delivery"
      order_status:
        | "pending"
        | "confirmed"
        | "processing"
        | "shipped"
        | "delivered"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      admin_role_type: [
        "full_admin",
        "product_manager",
        "support",
        "super_admin",
      ],
      delivery_type: ["collection", "delivery"],
      order_status: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
    },
  },
} as const
