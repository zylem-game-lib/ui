import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-graph > .zylem-viewport-content', {
  backgroundImage: 'radial-gradient(circle, rgba(97, 166, 232, 0.32) 1px, transparent 1px)',
  backgroundSize: '20px 20px',
});

globalStyle('.zylem-graph-links', {
  position: 'absolute',
  inset: 0,
  overflow: 'visible',
  pointerEvents: 'none',
  fill: 'none',
  stroke: vars.colors.primary,
  strokeWidth: '2px',
});

globalStyle('.zylem-graph-node', {
  position: 'absolute',
  transform: 'translate(-50%, -50%)',
  width: 'max-content',
  cursor: 'auto',
});
