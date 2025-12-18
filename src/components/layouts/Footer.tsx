import { Camera } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">摄影博客</span>
          </div>
          <p className="text-sm text-muted-foreground">
            用镜头记录世界，用光影诉说故事
          </p>
          <p className="text-xs text-muted-foreground">
            © 2025 摄影博客. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
