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
  FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { createCategory, updateCategory } from '@/db/api';
import type { Category } from '@/types/types';
import { toast } from 'sonner';

const categorySchema = z.object({
  name: z.string().min(1, '请输入分类名称'),
  slug: z.string().min(1, '请输入分类别名').regex(/^[a-z0-9-]+$/, '别名只能包含小写字母、数字和连字符'),
  description: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  category?: Category | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function CategoryForm({ category, onSuccess, onCancel }: CategoryFormProps) {
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || '',
      slug: category?.slug || '',
      description: category?.description || '',
    },
  });

  const onSubmit = async (values: CategoryFormValues) => {
    try {
      setSubmitting(true);

      const data: any = {
        name: values.name,
        slug: values.slug,
        description: values.description || '',
      };

      if (category) {
        await updateCategory(category.id, data);
        toast.success('更新成功');
      } else {
        await createCategory(data);
        toast.success('添加成功');
      }

      onSuccess();
    } catch (error: any) {
      console.error('保存失败:', error);
      if (error.message?.includes('duplicate') || error.message?.includes('unique')) {
        toast.error('分类别名已存在，请使用其他别名');
      } else {
        toast.error('保存失败');
      }
    } finally {
      setSubmitting(false);
    }
  };

  // 自动生成 slug
  const handleNameChange = (name: string) => {
    if (!category) {
      // 只在新建时自动生成
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
        .replace(/^-+|-+$/g, '');
      form.setValue('slug', slug);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Name */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>分类名称 *</FormLabel>
              <FormControl>
                <Input
                  placeholder="例如：风光摄影"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e);
                    handleNameChange(e.target.value);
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
              <FormLabel>分类别名 *</FormLabel>
              <FormControl>
                <Input
                  placeholder="例如：landscape"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                用于URL中的唯一标识，只能包含小写字母、数字和连字符
              </FormDescription>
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
              <FormLabel>分类描述</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="输入分类描述"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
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
