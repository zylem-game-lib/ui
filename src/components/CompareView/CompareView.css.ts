import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-compare-layer', {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
});

globalStyle('.zylem-compare-layer > :is(img, canvas, svg)', {
  display: 'block',
  width: '100%',
  height: '100%',
});

globalStyle('.zylem-compare-label', {
  position: 'absolute',
  top: vars.spacing.sm,
  left: vars.spacing.sm,
  padding: `${vars.spacing.xs} ${vars.spacing.sm}`,
  background: 'rgba(6, 18, 30, 0.86)',
  color: vars.colors.text,
  fontFamily: vars.typography.fontFamily,
  fontSize: '12px',
  borderRadius: vars.radii.control,
  pointerEvents: 'none',
});

globalStyle('.zylem-compare-label[data-after]', {
  left: 'auto',
  right: vars.spacing.sm,
});

globalStyle('.zylem-compare-divider', {
  position: 'absolute',
  top: 0,
  bottom: 0,
  width: '28px',
  transform: 'translateX(-50%)',
  display: 'grid',
  placeItems: 'center',
  cursor: 'ew-resize',
  touchAction: 'none',
});

globalStyle('.zylem-compare-divider::before', {
  content: '""',
  position: 'absolute',
  insetBlock: 0,
  width: '2px',
  background: vars.colors.text,
  boxShadow: '0 0 4px #081322',
});

globalStyle('.zylem-compare-divider > span', {
  position: 'relative',
  width: '100%',
  borderRadius: vars.radii.button,
  background: vars.material.buttonGlass,
  backgroundColor: vars.colors.surface,
  boxShadow: vars.effects.shadowButton,
  color: vars.colors.text,
  font: `bold 18px/28px ${vars.typography.fontFamily}`,
  textAlign: 'center',
});

globalStyle('.zylem-compare-divider:focus-visible > span', {
  outline: `2px solid ${vars.colors.on}`,
});

globalStyle('.zylem-compare-divider:hover > span', { background: vars.material.buttonGlassHover });
