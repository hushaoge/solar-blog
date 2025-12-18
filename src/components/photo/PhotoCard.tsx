import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { MapPin, Eye, Heart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Photo } from '@/types/types';
import { likePhoto, unlikePhoto, checkPhotoLiked } from '@/db/api';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface PhotoCardProps {
  photo: Photo;
  onLikeChange?: () => void;
}

export function PhotoCard({ photo, onLikeChange }: PhotoCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(photo.like_count || 0);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    // 检查当前用户是否已点赞
    checkPhotoLiked(photo.id).then(setIsLiked);
  }, [photo.id]);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isLiking) return;

    try {
      setIsLiking(true);
      
      if (isLiked) {
        await unlikePhoto(photo.id);
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
        toast.success('已取消喜欢');
      } else {
        await likePhoto(photo.id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
        toast.success('已添加到喜欢');
      }

      onLikeChange?.();
    } catch (error) {
      console.error('点赞操作失败:', error);
      toast.error('操作失败，请稍后重试');
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <Link to={`/photo/${photo.id}`}>
      <Card className="group overflow-hidden border-border hover:shadow-lg transition-all duration-300">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={photo.image_url}
            alt={photo.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* 点赞按钮 */}
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "absolute top-2 right-2 bg-white/90 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-300",
              isLiked && "opacity-100"
            )}
            onClick={handleLike}
            disabled={isLiking}
          >
            <Heart
              className={cn(
                "h-5 w-5 transition-colors",
                isLiked ? "fill-red-500 text-red-500" : "text-foreground"
              )}
            />
          </Button>

          {/* 悬浮信息 */}
          <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <h3 className="font-semibold text-lg mb-1 line-clamp-1">
              {photo.title}
            </h3>
            {photo.description && (
              <p className="text-sm text-white/90 line-clamp-2 mb-2">
                {photo.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-xs text-white/80">
              {photo.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {photo.location}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                {likeCount}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {photo.view_count}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
