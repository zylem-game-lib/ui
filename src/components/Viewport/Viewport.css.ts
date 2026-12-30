import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';
import { checkerBackground } from '../PixelGrid/PixelGrid.css';

globalStyle('.zylem-viewport', {
  position: 'relative',
  width: '100%',
  height: '100%',
  minWidth: 0,
  minHeight: 0,
  overflow: 'clip',
  isolation: 'isolate',
  touchAction: 'none',
  userSelect: 'none',
  background: vars.material.fieldGlass,
  boxShadow: vars.effects.shadowInset,
  borderRadius: vars.radii.control,
});

globalStyle('.zylem-viewport:focus-visible', {
  outline: `2px solid ${vars.colors.primary}`,
  outlineOffset: '-2px',
});

globalStyle('.zylem-viewport[data-pan="drag"]', { cursor: 'grab' });
globalStyle('.zylem-viewport[data-pan="panning"]', { cursor: 'grabbing' });

globalStyle('.zylem-viewport-content', {
  position: 'absolute',
  top: 0,
  left: 0,
  transformOrigin: '0 0',
});

globalStyle('.zylem-viewport-content[data-checker]', { background: checkerBackground });
globalStyle('.zylem-viewport-content > img, .zylem-viewport-content > canvas', {
  display: 'block',
  width: '100%',
  height: '100%',
});
