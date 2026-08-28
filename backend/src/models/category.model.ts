export interface CreateCategoryData {
  store_id: string;
  parent_category_id?: string | null;
  name: string;
  description?: string | null;
}

export interface UpdateCategoryData {
  name?: string;
  description?: string | null;
  parent_category_id?: string | null;
}

export interface Category {
  id: string;
  store_id: string;
  parent_category_id: string | null;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: Date;
}