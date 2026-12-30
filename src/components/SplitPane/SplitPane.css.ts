import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-split-pane', {
  position: 'relative',
  display: 'flex',
  minHeight: 0,
  minWidth: 0,
  height: '100%',
});

globalStyle('.zylem-split-rail', {
  position: 'relative',
  flex: 'none',
  minHeight: 0,
  maxWidth: '100%',
  paddingRight: vars.spacing.sm,
  boxSizing: 'border-box',
});

globalStyle('.zylem-split-rail > .zylem-panel', { height: '100%' });

globalStyle('.zylem-split-body', {
  display: 'flex',
  flexDirection: 'column',
});

globalStyle('.zylem-split-content', {
  flex: 1,
  minHeight: 0,
  overflowX: 'hidden',
  overflowY: 'auto',
  padding: vars.spacing.sm,
});

globalStyle('.zylem-split-divider', {
  position: 'absolute',
  inset: '0 0 0 auto',
  width: vars.spacing.sm,
  touchAction: 'none',
  userSelect: 'none',
  cursor: 'col-resize',
  borderRadius: vars.radii.control,
});

globalStyle('.zylem-split-divider:is(:hover, :active, :focus-visible)', {
  background: 'rgba(97,166,232,0.4)',
});

globalStyle('.zylem-split-tab', {
  position: 'absolute',
  left: 0,
  top: '50%',
  transform: 'translateY(-50%)',
  zIndex: 1,
  padding: '16px 3px',
  lineHeight: 0,
  background: vars.material.glassPanel,
  color: vars.colors.primary,
  border: '1px solid rgba(97,166,232,0.5)',
  borderRadius: `0 ${vars.radii.control} ${vars.radii.control} 0`,
  backdropFilter: `blur(${vars.effects.blurSm})`,
  boxShadow: vars.effects.shadowButton,
  cursor: 'pointer',
});

globalStyle('.zylem-split-tab:is(:hover, :focus-visible)', {
  color: vars.colors.text,
  background: vars.material.buttonGlassHover,
  boxShadow: vars.effects.focusRing,
});

globalStyle('.zylem-split-main', { flex: 1, minWidth: 0, minHeight: 0 });
