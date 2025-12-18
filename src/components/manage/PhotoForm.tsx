import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { ImageUpload } from '@/components/photo/ImageUpload';
import { createPhoto, updatePhoto, getCategories, getTags } from '@/db/api';
import type { Photo, Category, Tag } from '@/types/types';
import { toast } from 'sonner';

const photoSchema = z.object({
  title: z.string().min(1, '请输入作品标题'),
  description: z.string().optional(),
  image_url: z.string().min(1, '请上传图片'),
  category_id: z.string().optional(),
  location: z.string().optional(),
  camera: z.string().optional(),
  lens: z.string().optional(),
  aperture: z.string().optional(),
  shutter_speed: z.string().optional(),
  iso: z.string().optional(),
  focal_length: z.string().optional(),
  taken_at: z.string().optional(),
  featured: z.boolean().default(false),
  tag_ids: z.array(z.string()).optional(),
});

type PhotoFormValues = z.infer<typeof photoSchema>;

interface PhotoFormProps {
  photo?: Photo | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PhotoForm({ photo, onSuccess, onCancel }: PhotoFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<PhotoFormValues>({
    resolver: zodResolver(photoSchema),
    defaultValues: {
      title: photo?.title || '',
      description: photo?.description || '',
      image_url: photo?.image_url || '',
      category_id: photo?.category_id || '',
      location: photo?.location || '',
      camera: photo?.camera || '',
      lens: photo?.lens || '',
      aperture: photo?.aperture || '',
      shutter_speed: photo?.shutter_speed || '',
      iso: photo?.iso || '',
      focal_length: photo?.focal_length || '',
      taken_at: photo?.taken_at ? photo.taken_at.split('T')[0] : '',
      featured: photo?.featured || false,
      tag_ids: photo?.tags?.map(t => t.id) || [],
    },
  });

  useEffect(() => {
    async function loadData() {
      try {
        const [categoriesData, tagsData] = await Promise.all([
          getCategories(),
          getTags(),
        ]);
        setCategories(categoriesData);
        setTags(tagsData);
      } catch (error) {
        console.error('加载数据失败:', error);
      }
    }
    loadData();
  }, []);

  const onSubmit = async (values: PhotoFormValues) => {
    try {
      setSubmitting(true);
      
      const data: any = {
        title: values.title,
        description: values.description || '',
        image_url: values.image_url,
        category_id: values.category_id || undefined,
        location: values.location || '',
        camera: values.camera || '',
        lens: values.lens || '',
        aperture: values.aperture || '',
        shutter_speed: values.shutter_speed || '',
        iso: values.iso || '',
        focal_length: values.focal_length || '',
        taken_at: values.taken_at ? new Date(values.taken_at).toISOString() : undefined,
        featured: values.featured || false,
        tag_ids: values.tag_ids || [],
      };

      if (photo) {
        await updatePhoto(photo.id, data);
        toast.success('更新成功');
      } else {
        await createPhoto(data);
        toast.success('添加成功');
      }

      onSuccess();
    } catch (error) {
      console.error('保存失败:', error);
      toast.error('保存失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Image Upload */}
        <FormField
          control={form.control}
          name="image_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>作品图片 *</FormLabel>
              <FormControl>
                <ImageUpload
                  onUploadSuccess={field.onChange}
                  currentImage={field.value}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Title */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>作品标题 *</FormLabel>
              <FormControl>
                <Input placeholder="输入作品标题" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>作品描述</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="输入作品描述"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category */}
        <FormField
          control={form.control}
          name="category_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>分类</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="选择分类" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags */}
        <FormField
          control={form.control}
          name="tag_ids"
          render={({ field }) => (
            <FormItem>
              <FormLabel>标签</FormLabel>
              <div className="flex flex-wrap gap-4">
                {tags.map((tag) => (
                  <FormItem
                    key={tag.id}
                    className="flex items-center space-x-2 space-y-0"
                  >
                    <FormControl>
                      <Checkbox
                        checked={field.value?.includes(tag.id)}
                        onCheckedChange={(checked) => {
                          const current = field.value || [];
                          if (checked) {
                            field.onChange([...current, tag.id]);
                          } else {
                            field.onChange(current.filter((id) => id !== tag.id));
                          }
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer">
                      {tag.name}
                    </FormLabel>
                  </FormItem>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Location */}
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>拍摄地点</FormLabel>
              <FormControl>
                <Input placeholder="例如：北京·故宫" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Camera Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="camera"
            render={({ field }) => (
              <FormItem>
                <FormLabel>相机</FormLabel>
                <FormControl>
                  <Input placeholder="例如：Canon EOS R5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="lens"
            render={({ field }) => (
              <FormItem>
                <FormLabel>镜头</FormLabel>
                <FormControl>
                  <Input placeholder="例如：RF 24-70mm f/2.8" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* EXIF Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <FormField
            control={form.control}
            name="aperture"
            render={({ field }) => (
              <FormItem>
                <FormLabel>光圈</FormLabel>
                <FormControl>
                  <Input placeholder="f/2.8" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="shutter_speed"
            render={({ field }) => (
              <FormItem>
                <FormLabel>快门</FormLabel>
                <FormControl>
                  <Input placeholder="1/125s" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="iso"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ISO</FormLabel>
                <FormControl>
                  <Input placeholder="100" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="focal_length"
            render={({ field }) => (
              <FormItem>
                <FormLabel>焦距</FormLabel>
                <FormControl>
                  <Input placeholder="50mm" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Taken At */}
        <FormField
          control={form.control}
          name="taken_at"
          render={({ field }) => (
            <FormItem>
              <FormLabel>拍摄日期</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Featured */}
        <FormField
          control={form.control}
          name="featured"
          render={({ field }) => (
            <FormItem className="flex items-center space-x-2 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="font-normal cursor-pointer">
                设为精选作品
              </FormLabel>
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex gap-4">
          <Button type="submit" disabled={submitting}>
            {submitting ? '保存中...' : '保存'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}
