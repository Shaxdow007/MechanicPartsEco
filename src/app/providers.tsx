import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig, useReducedMotion } from 'motion/react';
import '@/i18n';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
          {children}
        </MotionConfig>
      </HelmetProvider>
    </QueryClientProvider>
  );
}
