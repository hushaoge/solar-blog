import { supabase } from './supabase';
import type { Category, Tag, Photo, Post, PhotoFormData, PostFormData } from '@/types/types';

// ==================== 分类相关 ====================

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  
  if (error) throw error;
  return data;
}

export async function createCategory(categoryData: { name: string; slug: string; description?: string }): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert([categoryData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateCategory(id: string, categoryData: Partial<{ name: string; slug: string; description?: string }>): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(categoryData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ==================== 标签相关 ====================

export async function getTags(): Promise<Tag[]> {
  const { data, error } = await supabase
    .from('tags')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ==================== 作品相关 ====================

export async function getPhotos(params?: {
  categoryId?: string;
  tagId?: string;
  featured?: boolean;
  limit?: number;
  offset?: number;
}): Promise<Photo[]> {
  let query = supabase
    .from('photos')
    .select(`
      *,
      category:categories!photos_category_id_fkey(*)
    `);

  if (params?.categoryId) {
    query = query.eq('category_id', params.categoryId);
  }

  if (params?.featured !== undefined) {
    query = query.eq('featured', params.featured);
  }

  query = query.order('created_at', { ascending: false });

  if (params?.limit) {
    query = query.limit(params.limit);
  }

  if (params?.offset) {
    query = query.range(params.offset, params.offset + (params.limit || 10) - 1);
  }

  const { data, error } = await query;
  
  if (error) throw error;

  // 获取标签
  const photos = Array.isArray(data) ? data : [];
  if (photos.length > 0) {
    const photoIds = photos.map(p => p.id);
    const { data: photoTagsData } = await supabase
      .from('photo_tags')
      .select('photo_id, tag:tags!photo_tags_tag_id_fkey(*)')
      .in('photo_id', photoIds);

    if (photoTagsData) {
      photos.forEach(photo => {
        photo.tags = photoTagsData
          .filter((pt: any) => pt.photo_id === photo.id)
          .map((pt: any) => pt.tag);
      });
    }
  }

  return photos;
}

export async function getPhotoById(id: string): Promise<Photo | null> {
  const { data, error } = await supabase
    .from('photos')
    .select(`
      *,
      category:categories!photos_category_id_fkey(*)
    `)
    .eq('id', id)
    .maybeSingle();
  
  if (error) throw error;
  
  if (data) {
    // 获取标签
    const { data: photoTagsData } = await supabase
      .from('photo_tags')
      .select('tag:tags!photo_tags_tag_id_fkey(*)')
      .eq('photo_id', id);

    if (photoTagsData) {
      data.tags = photoTagsData.map((pt: any) => pt.tag);
    }
  }

  return data;
}

export async function createPhoto(photoData: PhotoFormData): Promise<Photo> {
  const { tag_ids, ...photoFields } = photoData;
  
  const { data, error } = await supabase
    .from('photos')
    .insert([photoFields])
    .select()
    .single();
  
  if (error) throw error;

  // 添加标签关联
  if (tag_ids && tag_ids.length > 0) {
    const photoTags = tag_ids.map(tagId => ({
      photo_id: data.id,
      tag_id: tagId
    }));
    
    await supabase.from('photo_tags').insert(photoTags);
  }

  return data;
}

export async function updatePhoto(id: string, photoData: Partial<PhotoFormData>): Promise<Photo> {
  const { tag_ids, ...photoFields } = photoData;
  
  const { data, error } = await supabase
    .from('photos')
    .update({ ...photoFields, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;

  // 更新标签关联
  if (tag_ids !== undefined) {
    // 删除旧的标签关联
    await supabase.from('photo_tags').delete().eq('photo_id', id);
    
    // 添加新的标签关联
    if (tag_ids.length > 0) {
      const photoTags = tag_ids.map(tagId => ({
        photo_id: id,
        tag_id: tagId
      }));
      
      await supabase.from('photo_tags').insert(photoTags);
    }
  }

  return data;
}

export async function deletePhoto(id: string): Promise<void> {
  const { error } = await supabase
    .from('photos')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function incrementPhotoViewCount(id: string): Promise<void> {
  const { error } = await supabase.rpc('increment', {
    row_id: id,
    table_name: 'photos'
  }).maybeSingle();
  
  // 如果 RPC 不存在，使用普通更新
  if (error) {
    const { data: photo } = await supabase
      .from('photos')
      .select('view_count')
      .eq('id', id)
      .maybeSingle();
    
    if (photo) {
      await supabase
        .from('photos')
        .update({ view_count: (photo.view_count || 0) + 1 })
        .eq('id', id);
    }
  }
}

// ==================== 博客文章相关 ====================

export async function getPosts(params?: {
  published?: boolean;
  limit?: number;
  offset?: number;
}): Promise<Post[]> {
  let query = supabase
    .from('posts')
    .select('*');

  if (params?.published !== undefined) {
    query = query.eq('published', params.published);
  }

  query = query.order('created_at', { ascending: false });

  if (params?.limit) {
    query = query.limit(params.limit);
  }

  if (params?.offset) {
    query = query.range(params.offset, params.offset + (params.limit || 10) - 1);
  }

  const { data, error } = await query;
  
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  
  if (error) throw error;
  return data;
}

export async function createPost(postData: PostFormData): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .insert([postData])
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updatePost(id: string, postData: Partial<PostFormData>): Promise<Post> {
  const { data, error } = await supabase
    .from('posts')
    .update({ ...postData, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deletePost(id: string): Promise<void> {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function incrementPostViewCount(id: string): Promise<void> {
  const { data: post } = await supabase
    .from('posts')
    .select('view_count')
    .eq('id', id)
    .maybeSingle();
  
  if (post) {
    await supabase
      .from('posts')
      .update({ view_count: (post.view_count || 0) + 1 })
      .eq('id', id);
  }
}

// ==================== 图片上传相关 ====================

export async function uploadImage(file: File): Promise<string> {
  // 文件名处理：只保留英文字母和数字
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const fileName = `photo_${timestamp}_${randomStr}.${ext}`;

  const { data, error } = await supabase.storage
    .from('app-8bc8ycx8mrcx_photos_images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) throw error;

  // 获取公共 URL
  const { data: urlData } = supabase.storage
    .from('app-8bc8ycx8mrcx_photos_images')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

export async function deleteImage(url: string): Promise<void> {
  // 从 URL 中提取文件路径
  const path = url.split('/').pop();
  if (!path) return;

  const { error } = await supabase.storage
    .from('app-8bc8ycx8mrcx_photos_images')
    .remove([path]);

  if (error) throw error;
}

// ==================== 点赞相关 ====================

// 生成用户唯一标识符（基于浏览器指纹）
function getUserIdentifier(): string {
  let identifier = localStorage.getItem('user_identifier');
  if (!identifier) {
    identifier = `user_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem('user_identifier', identifier);
  }
  return identifier;
}

// 点赞作品
export async function likePhoto(photoId: string): Promise<void> {
  const userIdentifier = getUserIdentifier();
  
  // 插入点赞记录
  const { error: insertError } = await supabase
    .from('photo_likes')
    .insert([{ photo_id: photoId, user_identifier: userIdentifier }]);
  
  if (insertError) throw insertError;

  // 更新点赞数
  const { data: photo } = await supabase
    .from('photos')
    .select('like_count')
    .eq('id', photoId)
    .maybeSingle();
  
  if (photo) {
    await supabase
      .from('photos')
      .update({ like_count: (photo.like_count || 0) + 1 })
      .eq('id', photoId);
  }
}

// 取消点赞
export async function unlikePhoto(photoId: string): Promise<void> {
  const userIdentifier = getUserIdentifier();
  
  // 删除点赞记录
  const { error: deleteError } = await supabase
    .from('photo_likes')
    .delete()
    .eq('photo_id', photoId)
    .eq('user_identifier', userIdentifier);
  
  if (deleteError) throw deleteError;

  // 更新点赞数
  const { data: photo } = await supabase
    .from('photos')
    .select('like_count')
    .eq('id', photoId)
    .maybeSingle();
  
  if (photo && photo.like_count > 0) {
    await supabase
      .from('photos')
      .update({ like_count: photo.like_count - 1 })
      .eq('id', photoId);
  }
}

// 检查用户是否已点赞
export async function checkPhotoLiked(photoId: string): Promise<boolean> {
  const userIdentifier = getUserIdentifier();
  
  const { data, error } = await supabase
    .from('photo_likes')
    .select('id')
    .eq('photo_id', photoId)
    .eq('user_identifier', userIdentifier)
    .maybeSingle();
  
  if (error) return false;
  return !!data;
}

// 批量检查多个作品的点赞状态
export async function checkPhotosLiked(photoIds: string[]): Promise<Record<string, boolean>> {
  if (photoIds.length === 0) return {};
  
  const userIdentifier = getUserIdentifier();
  
  const { data, error } = await supabase
    .from('photo_likes')
    .select('photo_id')
    .in('photo_id', photoIds)
    .eq('user_identifier', userIdentifier);
  
  if (error) return {};
  
  const likedMap: Record<string, boolean> = {};
  photoIds.forEach(id => {
    likedMap[id] = false;
  });
  
  if (data) {
    data.forEach((like: any) => {
      likedMap[like.photo_id] = true;
    });
  }
  
  return likedMap;
}
