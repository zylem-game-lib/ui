import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-overlay-canvas', {
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  overflow: 'clip',
});

globalStyle('.zylem-overlay-handle', {
  position: 'absolute',
  transform: 'translate(-50%, -50%)',
  display: 'grid',
  placeItems: 'center',
  padding: 0,
  width: '24px',
  height: '24px',
  border: 0,
  background: 'transparent',
  borderRadius: '50%',
  pointerEvents: 'auto',
  touchAction: 'none',
  cursor: 'pointer',
});

globalStyle('.zylem-overlay-handle[data-region]', { borderRadius: 0 });

globalStyle('.zylem-overlay-handle:not([data-region])::before', {
  content: '""',
  width: '9px',
  height: '9px',
  background: vars.colors.primaryActive,
  border: `2px solid ${vars.colors.text}`,
  borderRadius: '50%',
  boxShadow: '0 0 0 1px #112437, 0 1px 4px rgba(0,0,0,0.65)',
});

globalStyle('.zylem-overlay-handle[aria-pressed="true"]::before', {
  background: vars.colors.on,
  outline: `2px solid ${vars.colors.on}`,
  outlineOffset: '2px',
});

globalStyle('.zylem-overlay-handle[data-movable]', { cursor: 'move' });
globalStyle('.zylem-overlay-handle:disabled', { opacity: 0.55, cursor: 'default' });
globalStyle('.zylem-overlay-handle:enabled:hover::before', { background: vars.colors.text });
globalStyle('.zylem-overlay-handle:focus-visible', {
  outline: `2px solid ${vars.colors.text}`,
  boxShadow: '0 0 0 3px #112437',
});
