import { Link } from 'react-router';
import { MapPin, Eye } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { Photo } from '@/types/types';

interface PhotoCardProps {
  photo: Photo;
}

export function PhotoCard({ photo }: PhotoCardProps) {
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
