import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-anchor-grid', {
  display: 'inline-grid',
  // Left and right describe physical screen edges in every locale.
  direction: 'ltr',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gridTemplateRows: 'repeat(3, 1fr)',
  gap: vars.spacing.xxs,
  width: '144px',
  aspectRatio: '16 / 9',
  padding: vars.spacing.xs,
  border: '1px solid rgba(97, 166, 232, 0.4)',
  borderRadius: vars.radii.control,
  background: vars.material.fieldGlass,
  boxShadow: vars.effects.shadowInset,
});

globalStyle('.zylem-anchor-cell', {
  display: 'grid',
  placeItems: 'center',
  padding: vars.spacing.xs,
  border: 'none',
  borderRadius: '4px',
  background: 'transparent',
  cursor: 'pointer',
});

globalStyle('.zylem-anchor-cell:nth-child(3n+1)', { justifyItems: 'start' });
globalStyle('.zylem-anchor-cell:nth-child(3n)', { justifyItems: 'end' });
globalStyle('.zylem-anchor-cell:nth-child(-n+3)', { alignItems: 'start' });
globalStyle('.zylem-anchor-cell:nth-last-child(-n+3)', { alignItems: 'end' });

globalStyle('.zylem-anchor-cell::after', {
  content: '""',
  width: '6px',
  height: '6px',
  borderRadius: '50%',
  background: vars.colors.textSecondary,
});

globalStyle('.zylem-anchor-cell:enabled:hover', {
  background: 'rgba(97, 166, 232, 0.16)',
});

globalStyle('.zylem-anchor-cell:focus-visible', {
  outline: `2px solid ${vars.colors.primary}`,
  outlineOffset: '-1px',
});

globalStyle('.zylem-anchor-cell[aria-checked="true"]::after', {
  width: '10px',
  height: '10px',
  background: vars.colors.on,
  boxShadow: vars.effects.glowOn,
});

globalStyle('.zylem-anchor-cell:disabled', {
  opacity: 0.45,
  cursor: 'not-allowed',
});
