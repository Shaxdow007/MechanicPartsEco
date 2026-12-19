import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HeroBackgroundSlider } from './HeroBackgroundSlider';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, values?: { count?: number }) =>
      key === 'common.showSlide' ? `slide-${values?.count}` : key,
  }),
}));

describe('HeroBackgroundSlider', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('stops and resumes automatic slide changes', () => {
    vi.useFakeTimers();
    render(<HeroBackgroundSlider />);

    const pauseButton = screen.getByRole('button', { name: 'common.pauseSlideshow' });
    fireEvent.click(pauseButton);
    expect(pauseButton.getAttribute('aria-pressed')).toBe('true');

    act(() => vi.advanceTimersByTime(13_000));
    expect(screen.getByRole('button', { name: 'slide-1' }).getAttribute('aria-current')).toBe('true');

    const playButton = screen.getByRole('button', { name: 'common.playSlideshow' });
    fireEvent.click(playButton);
    act(() => vi.advanceTimersByTime(6_500));
    expect(screen.getByRole('button', { name: 'slide-2' }).getAttribute('aria-current')).toBe('true');
  });
});
