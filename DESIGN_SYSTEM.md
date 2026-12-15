# Auto Hassani Pro design system

This interface follows the stricter shared guidance from Impeccable, UI UX Pro Max, and Taste Skill.

## Rules we enforce

1. Use one obvious primary action per view; red is reserved for that action, active state, key link, or a small brand moment.
2. Let neutral surfaces, borders, and typography carry the layout; never use a large red wash or a default red gradient.
3. Keep the reading order left-aligned, hierarchy-led, and content-first; avoid centered-everything layouts and nested decorative cards.
4. Use Sora for headings and Inter for interface/body copy, with fluid headings, 16px minimum mobile body text, and comfortable line height.
5. Use the 4/8px spacing rhythm and shared radius, border, shadow, and motion tokens instead of isolated values.
6. Use Lucide SVG icons only; icons support labels and never replace essential text or communicate status through color alone.
7. Give every interactive control a minimum 44px target plus hover, focus-visible, active, disabled, loading, empty, and error treatment where relevant.
8. Build mobile-first with fluid Grid/Flex layouts, safe-area padding, `dvh`, wrapping controls, responsive images, and locally scrollable tables.
9. Meet WCAG AA for text and controls, preserve semantic HTML and labels, support keyboard/Escape behavior, and honor reduced motion.
10. Motion must explain feedback or state change, last 150–250ms, and use ease-out; omit decorative animation and spring theatrics.

## Token layers

- Primitive: `navy-50`–`navy-950`, `signal-50`–`signal-950`, spacing, radii, shadows, typefaces, durations, easing.
- Semantic: `primary`, `surface`, `ink`, `muted`, `line`, `ring`, `danger`, `success`, `warning`, and `info`, each with supporting roles.
- Component: control heights, button/input/dialog/card radii, page gutter, content width, section spacing, and safe-area utilities.

The source of truth is `src/index.css`. Light mode uses `#BE123C` for primary actions. Destructive feedback uses the distinct magenta-crimson `#94104F` and must include an icon and message. Dark mode retunes primary to `#FB7185` with near-black text to prevent glare.
