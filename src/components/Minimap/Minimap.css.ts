import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-minimap', {
  position: 'relative',
  overflow: 'hidden',
  flex: 'none',
  width: 'clamp(40px, 12%, 132px)',
  height: '100%',
  background: vars.colors.backgroundTranslucent,
  cursor: 'pointer',
  userSelect: 'none',
  touchAction: 'none',
});

globalStyle('.zylem-minimap:active', { cursor: 'grabbing' });
globalStyle('.zylem-minimap > :is(canvas, svg)', {
  display: 'block',
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
});

globalStyle('.zylem-minimap-viewport', {
  position: 'absolute',
  insetInline: 0,
  boxSizing: 'border-box',
  minHeight: '2px',
  background: 'rgba(97,166,232,0.2)',
  boxShadow: `inset 0 0 0 1px ${vars.colors.primary}`,
  pointerEvents: 'none',
});

globalStyle('.zylem-minimap:is(:hover, :focus-visible) .zylem-minimap-viewport', {
  background: 'rgba(97,166,232,0.35)',
});
