import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoGrid } from '@/components/photo/PhotoGrid';
import { getCategoryBySlug, getPhotos } from '@/db/api';
import type { Category, Photo } from '@/types/types';

export function CategoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!slug) return;

      try {
        setLoading(true);
        const categoryData = await getCategoryBySlug(slug);
        setCategory(categoryData);

        if (categoryData) {
          const photosData = await getPhotos({ categoryId: categoryData.id });
          setPhotos(photosData);
        }
      } catch (error) {
        console.error('加载分类失败:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4">
          <div className="h-8 bg-muted rounded w-1/3 animate-pulse mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground mb-4">分类不存在</p>
          <Button asChild>
            <Link to="/categories">返回分类列表</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/categories">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回分类列表
          </Link>
        </Button>

        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-4 text-foreground">{category.name}</h1>
          {category.description && (
            <p className="text-muted-foreground">{category.description}</p>
          )}
          <p className="text-sm text-muted-foreground mt-2">
            共 {photos.length} 张作品
          </p>
        </div>

        {/* Photo Grid */}
        <PhotoGrid photos={photos} loading={loading} />
      </div>
    </div>
  );
}
