import { useEffect, useState } from 'react';
import { PhotoGrid } from '@/components/photo/PhotoGrid';
import { getPhotos, getCategories } from '@/db/api';
import type { Photo, Category } from '@/types/types';
import { Button } from '@/components/ui/button';

export function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (error) {
        console.error('加载分类失败:', error);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    async function loadPhotos() {
      try {
        setLoading(true);
        const data = await getPhotos({ 
          categoryId: selectedCategory 
        });
        setPhotos(data);
      } catch (error) {
        console.error('加载作品失败:', error);
      } finally {
        setLoading(false);
      }
    }

    loadPhotos();
  }, [selectedCategory]);

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4 text-foreground">作品集</h1>
          <p className="text-muted-foreground">探索我的摄影作品</p>
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2 justify-center">
          <Button
            variant={selectedCategory === undefined ? 'default' : 'outline'}
            onClick={() => setSelectedCategory(undefined)}
          >
            全部
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </Button>
          ))}
        </div>

        {/* Photo Grid */}
        <PhotoGrid photos={photos} loading={loading} />
      </div>
    </div>
  );
}
