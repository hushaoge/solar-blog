// 数据库类型定义

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Photo {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  category_id?: string;
  location?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter_speed?: string;
  iso?: string;
  focal_length?: string;
  taken_at?: string;
  featured: boolean;
  view_count: number;
  like_count: number;
  created_at: string;
  updated_at: string;
  // 关联数据
  category?: Category;
  tags?: Tag[];
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  cover_image?: string;
  published: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface PhotoFormData {
  title: string;
  description?: string;
  image_url: string;
  category_id?: string;
  location?: string;
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter_speed?: string;
  iso?: string;
  focal_length?: string;
  taken_at?: string;
  featured?: boolean;
  tag_ids?: string[];
}

export interface PostFormData {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  cover_image?: string;
  published?: boolean;
}

export interface Profile {
  id: string;
  username?: string;
  email?: string;
  avatar_url?: string;
  created_at: string;
}
