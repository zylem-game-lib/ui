import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-drag-grid', {
  display: 'grid',
  gap: vars.spacing.sm,
});

globalStyle('.zylem-drag-item', {
  position: 'relative',
  display: 'grid',
  justifyItems: 'center',
  alignContent: 'center',
  gap: vars.spacing.xs,
  minWidth: 0,
  padding: vars.spacing.sm,
  color: vars.colors.text,
  background: vars.material.panelHeaderGloss,
  borderRadius: vars.radii.control,
  boxShadow: 'inset 0 0 0 1px rgba(97,166,232,0.25)',
  cursor: 'grab',
  userSelect: 'none',
});

globalStyle('.zylem-drag-item:is(:hover, :focus-visible)', {
  background: vars.material.glassPanel,
  boxShadow: vars.effects.focusRing,
});

globalStyle('.zylem-drag-item[data-dragging]', { opacity: 0.5 });
globalStyle('.zylem-drag-item[data-before]::before, .zylem-drag-item[data-after]::after', {
  content: '""',
  position: 'absolute',
  top: 0,
  bottom: 0,
  width: '3px',
  borderRadius: '2px',
  background: vars.colors.on,
  boxShadow: vars.effects.glowOn,
  pointerEvents: 'none',
});
globalStyle('.zylem-drag-item[data-before]::before', { left: '-5px' });
globalStyle('.zylem-drag-item[data-after]::after', { right: '-5px' });
