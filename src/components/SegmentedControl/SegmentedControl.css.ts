import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-segmented-control', {
  display: 'inline-flex',
  isolation: 'isolate',
});

globalStyle('.zylem-segmented-control > .zylem-button', {
  flex: '1 0 auto',
});

globalStyle('.zylem-segmented-control > .zylem-button:not(:first-child)', {
  borderStartStartRadius: 0,
  borderEndStartRadius: 0,
  marginInlineStart: '-1px',
});

globalStyle('.zylem-segmented-control > .zylem-button:not(:last-child)', {
  borderStartEndRadius: 0,
  borderEndEndRadius: 0,
});

globalStyle('.zylem-segmented-control > .zylem-button[data-on]', {
  zIndex: 1,
  fontWeight: 800,
});

globalStyle('.zylem-segmented-control > .zylem-button:focus-visible', {
  zIndex: 2,
  outline: `2px solid ${vars.colors.text}`,
  outlineOffset: '1px',
});
