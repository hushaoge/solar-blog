import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ManagePhotos } from '@/components/manage/ManagePhotos';
import { ManagePosts } from '@/components/manage/ManagePosts';
import { ManageCategories } from '@/components/manage/ManageCategories';

export function ManagePage() {
  const [activeTab, setActiveTab] = useState('photos');

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 text-foreground">内容管理</h1>
          <p className="text-muted-foreground">管理作品、文章和分类</p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8">
            <TabsTrigger value="photos">作品管理</TabsTrigger>
            <TabsTrigger value="posts">文章管理</TabsTrigger>
            <TabsTrigger value="categories">分类管理</TabsTrigger>
          </TabsList>

          <TabsContent value="photos">
            <ManagePhotos />
          </TabsContent>

          <TabsContent value="posts">
            <ManagePosts />
          </TabsContent>

          <TabsContent value="categories">
            <ManageCategories />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
