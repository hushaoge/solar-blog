import type { ReactNode } from 'react';
import { Layout } from './components/layouts/Layout';
import { HomePage } from './pages/HomePage';
import { GalleryPage } from './pages/GalleryPage';
import { PhotoDetailPage } from './pages/PhotoDetailPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { BlogPage } from './pages/BlogPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { ManagePage } from './pages/ManagePage';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  children?: RouteConfig[];
}

const routes: RouteConfig[] = [
  {
    name: 'Layout',
    path: '/',
    element: <Layout />,
    children: [
      {
        name: '首页',
        path: '/',
        element: <HomePage />,
      },
      {
        name: '作品集',
        path: '/gallery',
        element: <GalleryPage />,
      },
      {
        name: '作品详情',
        path: '/photo/:id',
        element: <PhotoDetailPage />,
      },
      {
        name: '分类',
        path: '/categories',
        element: <CategoriesPage />,
      },
      {
        name: '分类详情',
        path: '/category/:slug',
        element: <CategoryDetailPage />,
      },
      {
        name: '摄影心得',
        path: '/blog',
        element: <BlogPage />,
      },
      {
        name: '文章详情',
        path: '/blog/:slug',
        element: <PostDetailPage />,
      },
      {
        name: '管理',
        path: '/manage',
        element: <ManagePage />,
      },
    ],
  },
];

export default routes;
