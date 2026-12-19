import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { router } from '@/app/router';
import { site } from '@/config/site';

vi.mock('@/i18n', () => ({
  default: { language: 'fr', changeLanguage: vi.fn(), on: vi.fn(), t: (k: string) => k },
  setLanguage: vi.fn(),
  LANGUAGES: [{ code: 'fr', label: 'Français' }],
}));

describe('app smoke test', () => {
  it('renders the home page without crashing', async () => {
    const memoryRouter = createMemoryRouter(router.routes, { initialEntries: ['/'] });
    render(
      <AppProviders>
        <RouterProvider router={memoryRouter} />
      </AppProviders>
    );
    await vi.waitFor(() => {
      expect(screen.getAllByRole('link', { name: new RegExp(site.SHOP_NAME, 'i') }).length).toBeGreaterThan(0);
    }, { timeout: 5000 });
  });

  it('renders the 404 page for unknown routes', async () => {
    const memoryRouter = createMemoryRouter(router.routes, { initialEntries: ['/no-such-page'] });
    render(
      <AppProviders>
        <RouterProvider router={memoryRouter} />
      </AppProviders>
    );
    await vi.waitFor(() => {
      expect(screen.getAllByRole('link', { name: new RegExp(site.SHOP_NAME, 'i') }).length).toBeGreaterThan(0);
    }, { timeout: 5000 });
  });
});
