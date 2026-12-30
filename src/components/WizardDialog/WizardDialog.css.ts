import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

const divider = '1px solid rgba(97, 166, 232, 0.22)';
const narrow = '(max-width: 500px)';

globalStyle('.zylem-wizard-count', {
  color: '#E0F0FF',
  font: `500 12px ${vars.typography.fontFamily}`,
  fontVariantNumeric: 'tabular-nums',
  textShadow: '0 1px 1px rgba(0,0,0,0.55)',
});

// Keep the step list and actions in place while a long view scrolls.
globalStyle('.zylem-wizard-body', {
  display: 'flex',
  flexDirection: 'column',
  padding: 0,
  background: 'rgba(7, 15, 24, 0.52)',
});

globalStyle('.zylem-wizard-steps', {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  rowGap: vars.spacing.sm,
  margin: 0,
  padding: `${vars.spacing.lg} ${vars.spacing.xl}`,
  listStyle: 'none',
  background: 'rgba(97, 166, 232, 0.06)',
  borderBottom: divider,
  '@media': {
    [narrow]: { padding: vars.spacing.md },
  },
});

globalStyle('.zylem-wizard-steps > li', {
  display: 'flex',
  alignItems: 'center',
  minWidth: 0,
});

globalStyle('.zylem-wizard-steps > li:not(:last-child)', {
  flexGrow: 1,
});

globalStyle('.zylem-wizard-steps > li:not(:last-child)::after', {
  content: '""',
  flex: '1 1 20px',
  marginInline: vars.spacing.md,
  height: '2px',
  background: 'rgba(133, 187, 239, 0.22)',
  '@media': {
    [narrow]: { flexBasis: '4px', marginInline: vars.spacing.xs, marginBottom: '21px' },
  },
});

globalStyle('.zylem-wizard-steps > li:has(button.zylem-wizard-step)::after', {
  background: vars.colors.primary,
});

globalStyle('.zylem-wizard-step', {
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  minWidth: 0,
  font: 'inherit',
  fontWeight: 600,
  color: '#A3B3C5',
  '@media': {
    [narrow]: { flexDirection: 'column', gap: vars.spacing.xs, fontSize: '12px' },
  },
});

globalStyle('.zylem-wizard-label', {
  overflow: 'hidden',
  maxWidth: '100%',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

globalStyle('.zylem-wizard-marker', {
  display: 'grid',
  placeItems: 'center',
  flex: 'none',
  boxSizing: 'border-box',
  width: '26px',
  height: '26px',
  borderRadius: '50%',
  border: '1px solid rgba(146, 205, 255, 0.35)',
  font: `600 12px ${vars.typography.fontFamilyMono}`,
});

globalStyle('.zylem-wizard-steps [aria-current] .zylem-wizard-step', {
  color: '#F4FAFF',
  fontWeight: 700,
});

globalStyle('.zylem-wizard-steps [aria-current] .zylem-wizard-marker', {
  background: vars.material.buttonGlassHover,
  borderColor: '#B2DBFF',
  boxShadow: `${vars.effects.shadowButton}, ${vars.effects.glowPrimary}`,
});

globalStyle('button.zylem-wizard-step', {
  padding: 0,
  border: 0,
  background: 'none',
  borderRadius: vars.radii.control,
  color: vars.colors.primary,
  cursor: 'pointer',
});

globalStyle('button.zylem-wizard-step .zylem-wizard-marker', {
  background: 'rgba(97, 166, 232, 0.14)',
  borderColor: 'currentColor',
});

globalStyle('button.zylem-wizard-step:is(:hover, :focus-visible):enabled', {
  color: '#D7EEFF',
  textDecoration: 'underline',
});

globalStyle('.zylem-wizard-view', {
  // Keep absolutely positioned form controls inside the scrolling view.
  position: 'relative',
  flex: '1 1 auto',
  minHeight: 0,
  overflowY: 'auto',
  overflowX: 'hidden',
  padding: vars.spacing.xl,
  margin: 0,
  outline: 'none',
  '@media': {
    [narrow]: { padding: vars.spacing.lg },
  },
});

globalStyle('.zylem-wizard .zylem-dialog-footer', {
  flexWrap: 'wrap',
  padding: `${vars.spacing.md} ${vars.spacing.lg}`,
  background: 'rgba(7, 15, 24, 0.7)',
  borderTop: divider,
  '@media': {
    [narrow]: { padding: vars.spacing.sm, gap: vars.spacing.xs },
  },
});

globalStyle('.zylem-wizard .zylem-dialog-footer > .zylem-button', {
  '@media': {
    [narrow]: { paddingInline: vars.spacing.sm, minHeight: '34px' },
  },
});

globalStyle('.zylem-wizard .zylem-dialog-footer > :first-child', {
  marginInlineEnd: 'auto',
});
