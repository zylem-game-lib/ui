import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-audio-preview', {
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.sm,
  color: vars.colors.text,
  fontFamily: vars.typography.fontFamily,
  fontSize: '12px',
  minWidth: 0,
});

globalStyle('.zylem-audio-preview-wave', {
  flex: 1,
  minWidth: 0,
  borderRadius: vars.radii.control,
  cursor: 'pointer',
});

globalStyle('.zylem-audio-preview-time', {
  whiteSpace: 'nowrap',
  fontFamily: vars.typography.fontFamilyMono,
  color: vars.colors.primary,
});
