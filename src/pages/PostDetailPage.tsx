import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, Eye, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { getPostBySlug, incrementPostViewCount } from '@/db/api';
import type { Post } from '@/types/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function PostDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPost() {
      if (!slug) return;

      try {
        setLoading(true);
        const data = await getPostBySlug(slug);
        setPost(data);

        // 增加浏览次数
        if (data) {
          await incrementPostViewCount(data.id);
        }
      } catch (error) {
        console.error('加载文章失败:', error);
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="h-8 bg-muted rounded w-2/3 animate-pulse mb-8" />
          <div className="space-y-4">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded w-5/6 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground mb-4">文章不存在</p>
          <Button asChild>
            <Link to="/blog">返回博客</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/blog">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回博客
          </Link>
        </Button>

        {/* Cover Image */}
        {post.cover_image && (
          <div className="mb-8 rounded-lg overflow-hidden">
            <img
              src={post.cover_image}
              alt={post.title}
              className="w-full h-auto"
            />
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
          {post.title}
        </h1>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-6 text-sm text-muted-foreground mb-8">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>
              {format(new Date(post.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            <span>{post.view_count} 次浏览</span>
          </div>
        </div>

        <Separator className="mb-8" />

        {/* Content */}
        <div className="prose prose-neutral dark:prose-invert max-w-none">
          <div
            className="text-foreground leading-relaxed whitespace-pre-wrap"
            style={{ wordBreak: 'break-word' }}
          >
            {post.content}
          </div>
        </div>
      </div>
    </div>
  );
}
