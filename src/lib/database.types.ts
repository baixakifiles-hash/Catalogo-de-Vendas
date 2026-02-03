export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          icon: string | null;
          subcategories: string[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          icon?: string | null;
          subcategories?: string[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          icon?: string | null;
          subcategories?: string[] | null;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string;
          price: number;
          images: string[];
          category_id: string | null;
          subcategory: string | null;
          featured: boolean;
          stock: boolean;
          specifications: Record<string, string> | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description: string;
          price: number;
          images?: string[];
          category_id?: string | null;
          subcategory?: string | null;
          featured?: boolean;
          stock?: boolean;
          specifications?: Record<string, string> | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string;
          price?: number;
          images?: string[];
          category_id?: string | null;
          subcategory?: string | null;
          featured?: boolean;
          stock?: boolean;
          specifications?: Record<string, string> | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      analytics_events: {
        Row: {
          id: string;
          event_type: string;
          session_id: string;
          user_agent: string | null;
          ip_address: string | null;
          metadata: Record<string, any>;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_type: string;
          session_id: string;
          user_agent?: string | null;
          ip_address?: string | null;
          metadata?: Record<string, any>;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_type?: string;
          session_id?: string;
          user_agent?: string | null;
          ip_address?: string | null;
          metadata?: Record<string, any>;
          created_at?: string;
        };
      };
      appearance_settings: {
        Row: {
          id: string;
          banner_images: string[];
          banner_1: string;
          banner_2: string;
          banner_3: string;
          banner_4: string;
          banner_5: string;
          banner_6: string;
          banner_1_url: string;
          banner_2_url: string;
          banner_3_url: string;
          banner_4_url: string;
          banner_5_url: string;
          banner_6_url: string;
          logo_url: string;
          pdf_logo_url: string;
          pdf_company_name: string;
          pdf_phone: string;
          pdf_address: string;
          pdf_cnpj: string;
          pdf_email: string;
          pdf_pix_key: string;
          catalog_theme: string;
          footer_delivery_text: string;
          footer_whatsapp_text: string;
          category_banner_title: string;
          category_banner_text: string;
          dark_primary_color: string;
          dark_accent_color: string;
          light_primary_color: string;
          light_accent_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          banner_images?: string[];
          banner_1?: string;
          banner_2?: string;
          banner_3?: string;
          banner_4?: string;
          banner_5?: string;
          banner_6?: string;
          banner_1_url?: string;
          banner_2_url?: string;
          banner_3_url?: string;
          banner_4_url?: string;
          banner_5_url?: string;
          banner_6_url?: string;
          logo_url?: string;
          pdf_logo_url?: string;
          pdf_company_name?: string;
          pdf_phone?: string;
          pdf_address?: string;
          pdf_cnpj?: string;
          pdf_email?: string;
          pdf_pix_key?: string;
          catalog_theme?: string;
          footer_delivery_text?: string;
          footer_whatsapp_text?: string;
          category_banner_title?: string;
          category_banner_text?: string;
          dark_primary_color?: string;
          dark_accent_color?: string;
          light_primary_color?: string;
          light_accent_color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          banner_images?: string[];
          banner_1?: string;
          banner_2?: string;
          banner_3?: string;
          banner_4?: string;
          banner_5?: string;
          banner_6?: string;
          banner_1_url?: string;
          banner_2_url?: string;
          banner_3_url?: string;
          banner_4_url?: string;
          banner_5_url?: string;
          banner_6_url?: string;
          logo_url?: string;
          pdf_logo_url?: string;
          pdf_company_name?: string;
          pdf_phone?: string;
          pdf_address?: string;
          pdf_cnpj?: string;
          pdf_email?: string;
          pdf_pix_key?: string;
          catalog_theme?: string;
          footer_delivery_text?: string;
          footer_whatsapp_text?: string;
          category_banner_title?: string;
          category_banner_text?: string;
          dark_primary_color?: string;
          dark_accent_color?: string;
          light_primary_color?: string;
          light_accent_color?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Category = Database['public']['Tables']['categories']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type AppearanceSettings = Database['public']['Tables']['appearance_settings']['Row'];
export type AnalyticsEvent = Database['public']['Tables']['analytics_events']['Row'];
