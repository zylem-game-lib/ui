import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-search-results', {
  overflowY: 'auto',
  overflowX: 'hidden',
  minHeight: 0,
  fontFamily: vars.typography.fontFamily,
  color: vars.colors.text,
});

globalStyle('.zylem-search-results h3', {
  fontSize: '12px',
  margin: 0,
  padding: `${vars.spacing.sm} ${vars.spacing.xs}`,
  overflowWrap: 'anywhere',
  color: vars.colors.primary,
  borderBottom: '1px solid rgba(97,166,232,0.22)',
});

globalStyle('.zylem-search-results button', {
  display: 'flex',
  gap: vars.spacing.sm,
  alignItems: 'baseline',
  padding: vars.spacing.xs,
  width: '100%',
  borderRadius: vars.radii.control,
  border: 0,
  textAlign: 'left',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontFamily: vars.typography.fontFamilyMono,
  fontSize: '12px',
});

globalStyle('.zylem-search-results button:is(:hover, :focus-visible)', {
  background: 'rgba(97,166,232,0.16)',
  boxShadow: `inset 2px 0 ${vars.colors.primary}`,
});

globalStyle('.zylem-search-results button > span', {
  minWidth: '4ch',
  textAlign: 'right',
  color: vars.colors.textSecondary,
});

globalStyle('.zylem-search-results code', {
  font: 'inherit',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

globalStyle('.zylem-search-results mark', {
  color: vars.colors.background,
  background: '#9ad8ff',
  borderRadius: '2px',
});
