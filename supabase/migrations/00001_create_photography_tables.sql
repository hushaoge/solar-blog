-- 创建分类表
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建标签表
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建作品表
CREATE TABLE IF NOT EXISTS photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  location TEXT,
  camera TEXT,
  lens TEXT,
  aperture TEXT,
  shutter_speed TEXT,
  iso TEXT,
  focal_length TEXT,
  taken_at TIMESTAMPTZ,
  featured BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建作品标签关联表
CREATE TABLE IF NOT EXISTS photo_tags (
  photo_id UUID REFERENCES photos(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (photo_id, tag_id)
);

-- 创建博客文章表
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_image TEXT,
  published BOOLEAN DEFAULT FALSE,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建图片存储桶
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-8bc8ycx8mrcx_photos_images', 'app-8bc8ycx8mrcx_photos_images', true)
ON CONFLICT (id) DO NOTHING;

-- 设置存储桶策略：允许所有人读取
CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
USING (bucket_id = 'app-8bc8ycx8mrcx_photos_images');

-- 设置存储桶策略：允许所有人上传
CREATE POLICY "Public upload access"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'app-8bc8ycx8mrcx_photos_images');

-- 设置存储桶策略：允许所有人删除
CREATE POLICY "Public delete access"
ON storage.objects FOR DELETE
USING (bucket_id = 'app-8bc8ycx8mrcx_photos_images');

-- 插入默认分类
INSERT INTO categories (name, slug, description) VALUES
('风光摄影', 'landscape', '自然风光与城市景观'),
('人像摄影', 'portrait', '人物肖像与情感表达'),
('街头摄影', 'street', '街头瞬间与生活记录'),
('建筑摄影', 'architecture', '建筑美学与空间艺术'),
('静物摄影', 'still-life', '静物构图与光影'),
('黑白摄影', 'black-white', '黑白影像的艺术表达')
ON CONFLICT (slug) DO NOTHING;

-- 插入默认标签
INSERT INTO tags (name, slug) VALUES
('自然', 'nature'),
('城市', 'urban'),
('旅行', 'travel'),
('日落', 'sunset'),
('夜景', 'night'),
('极简', 'minimal'),
('复古', 'vintage'),
('情绪', 'mood')
ON CONFLICT (slug) DO NOTHING;