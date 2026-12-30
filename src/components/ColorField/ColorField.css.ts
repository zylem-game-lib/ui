import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-color-field', {
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: vars.spacing.sm,
});

globalStyle('.zylem-color-field .zylem-field', {
  fontFamily: vars.typography.fontFamilyMono,
});

globalStyle('.zylem-color-well', {
  position: 'relative',
  display: 'flex',
  borderRadius: vars.radii.control,
});

globalStyle('.zylem-color-well input', {
  position: 'absolute',
  inset: 0,
  cursor: 'pointer',
  width: '100%',
  height: '100%',
  padding: 0,
  border: 0,
  opacity: 0,
});

globalStyle('.zylem-color-well:focus-within', {
  outline: `2px solid ${vars.colors.primary}`,
  outlineOffset: '1px',
});

globalStyle('.zylem-color-well[data-disabled]', { opacity: 0.45 });
globalStyle('.zylem-color-well input:disabled', { cursor: 'not-allowed' });
