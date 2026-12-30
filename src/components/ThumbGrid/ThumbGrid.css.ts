import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-thumb-grid', {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(min(72px, 100%), 1fr))',
  alignItems: 'start',
  gap: vars.spacing.sm,
  minWidth: 0,
});

globalStyle('.zylem-thumb-grid > .zylem-add-tile[data-variant="fill"]', {
  minHeight: 0,
  height: 'auto',
  aspectRatio: '1',
  overflow: 'hidden',
  borderRadius: vars.radii.control,
});

globalStyle('.zylem-thumb-grid .zylem-add-tile-label', {
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});

globalStyle('.zylem-thumb-tile', {
  position: 'relative',
  display: 'block',
  boxSizing: 'border-box',
  width: '100%',
  minWidth: 0,
  padding: 0,
  margin: 0,
  border: 0,
  borderRadius: vars.radii.control,
  background: 'transparent',
  color: vars.colors.text,
  fontFamily: vars.typography.fontFamily,
  fontSize: '12px',
  cursor: 'pointer',
  userSelect: 'none',
  alignSelf: 'start',
});

globalStyle('.zylem-thumb-media', {
  display: 'grid',
  boxSizing: 'border-box',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gridTemplateRows: 'minmax(0, 1fr)',
  placeItems: 'center',
  width: '100%',
  aspectRatio: '1',
  overflow: 'hidden',
  padding: '3px',
  borderRadius: vars.radii.control,
  border: '1px solid rgba(97, 166, 232, 0.32)',
  background: vars.material.fieldGlass,
  boxShadow: vars.effects.shadowInset,
  transition: `border-color ${vars.motion.fast} ${vars.motion.easeOut}`,
});

globalStyle('.zylem-thumb-media > :is(img, canvas, svg)', {
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  imageRendering: 'pixelated',
});

globalStyle('.zylem-thumb-media[data-split]', {
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gridTemplateRows: 'none',
  gridAutoRows: 'minmax(0, 1fr)',
  gap: '2px',
});

globalStyle('.zylem-thumb-media[data-split] > :last-child:nth-child(odd)', {
  gridColumn: '1 / -1',
});

globalStyle('.zylem-thumb-caption', {
  display: 'block',
  marginTop: vars.spacing.xs,
  overflow: 'hidden',
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

globalStyle('.zylem-thumb-dirty', {
  position: 'absolute',
  top: '5px',
  right: '5px',
  width: '7px',
  height: '7px',
  borderRadius: '50%',
  background: '#ffcd75',
  boxShadow: '0 0 0 1px #11151c, 0 0 5px rgba(255, 205, 117, 0.7)',
});

globalStyle('.zylem-thumb-badge', {
  position: 'absolute',
  top: vars.spacing.xs,
  left: vars.spacing.xs,
});

globalStyle('.zylem-thumb-tile:hover:enabled .zylem-thumb-media', {
  borderColor: vars.colors.primary,
});

globalStyle('.zylem-thumb-tile[aria-pressed="true"] .zylem-thumb-media', {
  borderColor: vars.colors.on,
  boxShadow: `inset 0 0 0 1px ${vars.colors.on}, ${vars.effects.glowPrimary}`,
});

globalStyle('.zylem-thumb-tile[aria-pressed="true"] .zylem-thumb-caption', {
  color: vars.colors.on,
  fontWeight: 700,
});

globalStyle('.zylem-thumb-tile:focus-visible', {
  outline: `2px solid ${vars.colors.text}`,
  outlineOffset: '2px',
});

globalStyle('.zylem-thumb-tile:disabled', {
  opacity: 0.45,
  cursor: 'not-allowed',
});
