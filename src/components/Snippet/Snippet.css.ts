import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-snippet', {
  minWidth: 0,
  fontFamily: vars.typography.fontFamily,
  color: vars.colors.text,
});

globalStyle('.zylem-snippet summary', {
  paddingBlock: vars.spacing.sm,
  cursor: 'pointer',
});

globalStyle('.zylem-snippet-body', {
  background: 'rgba(4,12,20,0.72)',
  boxShadow: vars.effects.shadowInset,
  borderRadius: vars.radii.control,
});

globalStyle('.zylem-snippet pre', {
  maxHeight: '20rem',
  overflow: 'auto',
  margin: 0,
  padding: vars.spacing.md,
});

globalStyle('.zylem-snippet code', {
  fontFamily: vars.typography.fontFamilyMono,
  fontSize: '13px',
  lineHeight: 1.5,
  userSelect: 'text',
});

globalStyle('.zylem-snippet-actions', {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: vars.spacing.sm,
  padding: `0 ${vars.spacing.sm} ${vars.spacing.sm}`,
  color: vars.colors.primary,
  fontSize: '12px',
});
