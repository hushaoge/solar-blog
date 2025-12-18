import { useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { ImageUpload } from '@/components/photo/ImageUpload';
import { createPost, updatePost } from '@/db/api';
import type { Post } from '@/types/types';
import { toast } from 'sonner';

const postSchema = z.object({
  title: z.string().min(1, '请输入文章标题'),
  slug: z.string().min(1, '请输入文章别名').regex(/^[a-z0-9-]+$/, '别名只能包含小写字母、数字和连字符'),
  content: z.string().min(1, '请输入文章内容'),
  excerpt: z.string().optional(),
  cover_image: z.string().optional(),
  published: z.boolean().default(false),
});

type PostFormValues = z.infer<typeof postSchema>;

interface PostFormProps {
  post?: Post | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function PostForm({ post, onSuccess, onCancel }: PostFormProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: post?.title || '',
      slug: post?.slug || '',
      content: post?.content || '',
      excerpt: post?.excerpt || '',
      cover_image: post?.cover_image || '',
      published: post?.published || false,
    },
  });

  const onSubmit = async (values: PostFormValues) => {
    try {
      setSubmitting(true);

      const data: any = {
        title: values.title,
        slug: values.slug,
        content: values.content,
        excerpt: values.excerpt || '',
        cover_image: values.cover_image || '',
        published: values.published || false,
      };

      if (post) {
        await updatePost(post.id, data);
        toast.success('更新成功');
      } else {
        await createPost(data);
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

  // 自动生成 slug
  const handleTitleChange = (title: string) => {
    if (!post) {
      // 只在新建时自动生成
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
        .replace(/^-+|-+$/g, '');
      form.setValue('slug', slug);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Cover Image */}
        <FormField
          control={form.control}
          name="cover_image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>封面图片</FormLabel>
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
              <FormLabel>文章标题 *</FormLabel>
              <FormControl>
                <Input
                  placeholder="输入文章标题"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleTitleChange(e.target.value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Slug */}
        <FormField
          control={form.control}
          name="slug"
          render={({ field }) => (
            <FormItem>
              <FormLabel>文章别名 *</FormLabel>
              <FormControl>
                <Input
                  placeholder="例如：my-first-post"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Excerpt */}
        <FormField
          control={form.control}
          name="excerpt"
          render={({ field }) => (
            <FormItem>
              <FormLabel>文章摘要</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="输入文章摘要"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Content */}
        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>文章内容 *</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="输入文章内容"
                  rows={15}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Published */}
        <FormField
          control={form.control}
          name="published"
          render={({ field }) => (
            <FormItem className="flex items-center space-x-2 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="font-normal cursor-pointer">
                发布文章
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
