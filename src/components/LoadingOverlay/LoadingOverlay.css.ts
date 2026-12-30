import { globalKeyframes, globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalKeyframes('zylem-loading-spin', {
  to: { transform: 'rotate(1turn)' },
});

globalStyle('.zylem-loading-overlay:not([hidden])', {
  position: 'absolute',
  inset: 0,
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.spacing.md,
  font: `600 ${vars.typography.fontSize} ${vars.typography.fontFamily}`,
  color: vars.colors.text,
  background: 'radial-gradient(ellipse at 50% 20%, rgba(38,76,112,0.82), rgba(10,20,30,0.96))',
  backdropFilter: `blur(${vars.effects.blurSm})`,
});

globalStyle('.zylem-loading-overlay::before', {
  content: '""',
  width: '24px',
  height: '24px',
  borderRadius: '50%',
  border: '3px solid rgba(97,166,232,0.3)',
  borderTopColor: vars.colors.on,
  boxShadow: vars.effects.glowPrimary,
  '@media': {
    '(prefers-reduced-motion: no-preference)': {
      animation: 'zylem-loading-spin 1s linear infinite',
    },
  },
});
