import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { compressImage, formatFileSize } from '@/utils/imageCompression';
import { uploadImage } from '@/db/api';
import { toast } from 'sonner';

interface ImageUploadProps {
  onUploadSuccess: (url: string) => void;
  currentImage?: string;
}

export function ImageUpload({ onUploadSuccess, currentImage }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | undefined>(currentImage);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    const originalSize = file.size;

    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
    if (!validTypes.includes(file.type)) {
      toast.error('不支持的文件格式', {
        description: '请上传 JPEG、PNG、GIF、WEBP 或 AVIF 格式的图片'
      });
      return;
    }

    try {
      setUploading(true);
      setProgress(20);

      // 压缩图片
      let fileToUpload = file;
      let compressed = false;
      
      if (originalSize > 1024 * 1024) {
        toast.info('图片较大，正在自动压缩...');
        fileToUpload = await compressImage(file);
        compressed = true;
        setProgress(50);
      }

      // 创建预览
      const previewUrl = URL.createObjectURL(fileToUpload);
      setPreview(previewUrl);
      setProgress(70);

      // 上传图片
      const url = await uploadImage(fileToUpload);
      setProgress(100);

      // 显示成功消息
      if (compressed) {
        toast.success('上传成功', {
          description: `图片已自动压缩：${formatFileSize(originalSize)} → ${formatFileSize(fileToUpload.size)}`
        });
      } else {
        toast.success('上传成功');
      }

      onUploadSuccess(url);
    } catch (error) {
      console.error('上传失败:', error);
      toast.error('上传失败', {
        description: error instanceof Error ? error.message : '请稍后重试'
      });
      setPreview(undefined);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [onUploadSuccess]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp', '.avif']
    },
    maxFiles: 1,
    disabled: uploading
  });

  const handleRemove = () => {
    setPreview(undefined);
    onUploadSuccess('');
  };

  return (
    <div className="space-y-4">
      {preview ? (
        <div className="relative rounded-lg overflow-hidden border border-border">
          <img
            src={preview}
            alt="预览"
            className="w-full h-64 object-cover"
          />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2"
            onClick={handleRemove}
            disabled={uploading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${isDragActive ? 'border-primary bg-accent' : 'border-border hover:border-primary'}
            ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-2">
            {uploading ? (
              <Loader2 className="h-10 w-10 text-muted-foreground animate-spin" />
            ) : (
              <Upload className="h-10 w-10 text-muted-foreground" />
            )}
            <div className="text-sm">
              {uploading ? (
                <p className="text-muted-foreground">上传中...</p>
              ) : isDragActive ? (
                <p className="text-foreground">放开以上传图片</p>
              ) : (
                <>
                  <p className="text-foreground">拖拽图片到此处，或点击选择</p>
                  <p className="text-muted-foreground mt-1">
                    支持 JPEG、PNG、GIF、WEBP、AVIF 格式，最大 1MB
                  </p>
                  <p className="text-muted-foreground text-xs mt-1">
                    超过 1MB 的图片将自动压缩
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {uploading && progress > 0 && (
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-center text-muted-foreground">
            {progress}%
          </p>
        </div>
      )}
    </div>
  );
}
