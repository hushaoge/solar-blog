import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoGrid } from '@/components/photo/PhotoGrid';
import { getPhotos } from '@/db/api';
import type { Photo } from '@/types/types';

export function HomePage() {
  const [featuredPhotos, setFeaturedPhotos] = useState<Photo[]>([]);
  const [recentPhotos, setRecentPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPhotos() {
      try {
        setLoading(true);
        const [featured, recent] = await Promise.all([
          getPhotos({ featured: true, limit: 3 }),
          getPhotos({ limit: 6 })
        ]);
        setFeaturedPhotos(featured);
        setRecentPhotos(recent);
      } catch (error) {
        console.error('加载作品失败:', error);
      } finally {
        setLoading(false);
      }
    }

    loadPhotos();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[70vh] flex items-center justify-center bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl xl:text-7xl font-bold mb-6 text-foreground">
            用镜头记录世界
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            探索光影的艺术，分享摄影的故事
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/gallery">
                浏览作品集
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/blog">摄影心得</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Photos */}
      {featuredPhotos.length > 0 && (
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-foreground">精选作品</h2>
            </div>
            <PhotoGrid photos={featuredPhotos} loading={loading} />
          </div>
        </section>
      )}

      {/* Recent Photos */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-foreground">最新作品</h2>
            <Button asChild variant="ghost">
              <Link to="/gallery">
                查看全部
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <PhotoGrid photos={recentPhotos} loading={loading} />
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <h2 className="text-3xl font-bold mb-6 text-foreground">关于摄影</h2>
          <p className="text-muted-foreground leading-relaxed">
            摄影不仅是按下快门的瞬间，更是对生活的观察和思考。
            在这里，我分享我的摄影作品和创作心得，
            希望能与更多热爱摄影的朋友交流学习。
          </p>
        </div>
      </section>
    </div>
  );
}
