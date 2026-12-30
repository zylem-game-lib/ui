import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-drop-overlay', {
  position: 'absolute',
  inset: 0,
  zIndex: 1,
  display: 'grid',
  placeItems: 'end center',
  padding: vars.spacing.lg,
  background: 'rgba(97,166,232,0.08)',
  outline: `2px dashed ${vars.colors.primary}`,
  outlineOffset: '-3px',
  color: vars.colors.text,
  fontFamily: vars.typography.fontFamily,
});

globalStyle('.zylem-drop-overlay[data-over]', {
  background: 'rgba(97,166,232,0.2)',
  outlineColor: vars.colors.on,
  outlineStyle: 'solid',
});

globalStyle('.zylem-drop-overlay > span', {
  pointerEvents: 'none',
  background: vars.colors.background,
  borderRadius: vars.radii.control,
  padding: `${vars.spacing.sm} ${vars.spacing.md}`,
  boxShadow: vars.effects.glowPrimary,
});
