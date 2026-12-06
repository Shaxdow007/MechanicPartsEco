import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/app/layouts/RootLayout';
import { PageSkeleton } from '@/app/layouts/RootLayout';

const HomePage = lazy(() => import('@/pages/HomePage'));
const PartsListingPage = lazy(() => import('@/pages/PartsListingPage'));
const ProductPage = lazy(() => import('@/pages/ProductPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('@/pages/OrderSuccessPage'));
const OrdersPage = lazy(() => import('@/pages/OrdersPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'pieces-auto/:brandSlug/:modelSlug/:versionSlug/:categorySlug?',
        element: <PartsListingPage />,
      },
      { path: 'pieces-auto/c/:categorySlug', element: <PartsListingPage /> },
      { path: 'produit/:slug', element: <ProductPage /> },
      { path: 'panier', element: <CartPage /> },
      { path: 'commande', element: <CheckoutPage /> },
      { path: 'commande/:number', element: <OrderSuccessPage /> },
      { path: 'mes-commandes', element: <OrdersPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export { PageSkeleton };
