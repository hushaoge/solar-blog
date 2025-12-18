import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, MapPin, Camera, Aperture, Timer, Zap, Eye, Calendar, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { getPhotoById, incrementPhotoViewCount, likePhoto, unlikePhoto, checkPhotoLiked } from '@/db/api';
import type { Photo } from '@/types/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function PhotoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    async function loadPhoto() {
      if (!id) return;
      
      try {
        setLoading(true);
        const data = await getPhotoById(id);
        setPhoto(data);
        setLikeCount(data?.like_count || 0);
        
        // 增加浏览次数
        if (data) {
          await incrementPhotoViewCount(id);
          // 检查点赞状态
          const liked = await checkPhotoLiked(id);
          setIsLiked(liked);
        }
      } catch (error) {
        console.error('加载作品失败:', error);
      } finally {
        setLoading(false);
      }
    }

    loadPhoto();
  }, [id]);

  const handleLike = async () => {
    if (!id || isLiking) return;

    try {
      setIsLiking(true);
      
      if (isLiked) {
        await unlikePhoto(id);
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
        toast.success('已取消喜欢');
      } else {
        await likePhoto(id);
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
        toast.success('已添加到喜欢');
      }
    } catch (error) {
      console.error('点赞操作失败:', error);
      toast.error('操作失败，请稍后重试');
    } finally {
      setIsLiking(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="aspect-video bg-muted rounded-lg animate-pulse mb-8" />
          <div className="h-8 bg-muted rounded w-1/2 animate-pulse mb-4" />
          <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!photo) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground mb-4">作品不存在</p>
          <Button asChild>
            <Link to="/gallery">返回作品集</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Back Button */}
        <Button asChild variant="ghost" className="mb-6">
          <Link to="/gallery">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回作品集
          </Link>
        </Button>

        {/* Photo Image */}
        <div className="mb-8 rounded-lg overflow-hidden bg-muted">
          <img
            src={photo.image_url}
            alt={photo.title}
            className="w-full h-auto"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="xl:col-span-2 space-y-6">
            {/* Title and Description */}
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
                {photo.title}
              </h1>
              {photo.description && (
                <p className="text-muted-foreground leading-relaxed">
                  {photo.description}
                </p>
              )}
            </div>

            {/* Tags */}
            {photo.tags && photo.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {photo.tags.map((tag) => (
                  <Badge key={tag.id} variant="secondary">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            )}

            <Separator />

            {/* Stats */}
            <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{photo.view_count} 次浏览</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                <span>{likeCount} 人喜欢</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {format(new Date(photo.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
                </span>
              </div>
            </div>

            {/* Like Button */}
            <Button
              size="lg"
              variant={isLiked ? "default" : "outline"}
              onClick={handleLike}
              disabled={isLiking}
              className="w-full md:w-auto"
            >
              <Heart
                className={cn(
                  "mr-2 h-5 w-5",
                  isLiked && "fill-current"
                )}
              />
              {isLiked ? '已喜欢' : '喜欢这张作品'}
            </Button>
          </div>

          {/* Sidebar - Photo Info */}
          <div className="space-y-6">
            {/* Category */}
            {photo.category && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-2 text-foreground">分类</h3>
                  <Badge variant="outline">{photo.category.name}</Badge>
                </CardContent>
              </Card>
            )}

            {/* Location */}
            {photo.location && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1 text-foreground">拍摄地点</h3>
                      <p className="text-sm text-muted-foreground">{photo.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Camera Info */}
            {(photo.camera || photo.lens) && (
              <Card>
                <CardContent className="pt-6 space-y-3">
                  <h3 className="font-semibold text-foreground">拍摄设备</h3>
                  {photo.camera && (
                    <div className="flex items-start gap-3">
                      <Camera className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="text-sm">
                        <p className="text-muted-foreground">相机</p>
                        <p className="text-foreground">{photo.camera}</p>
                      </div>
                    </div>
                  )}
                  {photo.lens && (
                    <div className="flex items-start gap-3">
                      <Camera className="h-4 w-4 text-muted-foreground mt-0.5" />
                      <div className="text-sm">
                        <p className="text-muted-foreground">镜头</p>
                        <p className="text-foreground">{photo.lens}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* EXIF Info */}
            {(photo.aperture || photo.shutter_speed || photo.iso || photo.focal_length) && (
              <Card>
                <CardContent className="pt-6 space-y-3">
                  <h3 className="font-semibold text-foreground">拍摄参数</h3>
                  {photo.aperture && (
                    <div className="flex items-center gap-3">
                      <Aperture className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        <span className="text-muted-foreground">光圈：</span>
                        <span className="text-foreground ml-1">{photo.aperture}</span>
                      </div>
                    </div>
                  )}
                  {photo.shutter_speed && (
                    <div className="flex items-center gap-3">
                      <Timer className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        <span className="text-muted-foreground">快门：</span>
                        <span className="text-foreground ml-1">{photo.shutter_speed}</span>
                      </div>
                    </div>
                  )}
                  {photo.iso && (
                    <div className="flex items-center gap-3">
                      <Zap className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        <span className="text-muted-foreground">ISO：</span>
                        <span className="text-foreground ml-1">{photo.iso}</span>
                      </div>
                    </div>
                  )}
                  {photo.focal_length && (
                    <div className="flex items-center gap-3">
                      <Camera className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        <span className="text-muted-foreground">焦距：</span>
                        <span className="text-foreground ml-1">{photo.focal_length}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
