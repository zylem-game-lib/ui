import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../theme.css';

/**
 * HyperGlass accordion: flat minimal section headers over glass content
 * regions. Shared by the editor's AccordionMenu markup and the library's
 * Accordion component.
 */
globalStyle('.zylem-accordion', {
  color: vars.colors.text,
  background: 'rgba(13, 21, 32, 0.9)',
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  minHeight: 0,
});

// The header is a heading element; its UA margins would open gaps around the
// trigger, and differ by heading level.
globalStyle('.accordion-header, .accordion-header-row', {
  position: 'sticky',
  top: 0,
  zIndex: 1,
  display: 'flex',
  margin: 0,
});

globalStyle('.accordion-header-row > .accordion-header', {
  position: 'static',
  flex: 1,
  minWidth: 0,
});

globalStyle('.accordion-actions', {
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.xs,
  paddingInlineEnd: vars.spacing.sm,
  background: 'rgba(18, 29, 44, 0.95)',
});

globalStyle('.accordion-item', {
  position: 'relative',
  background: 'rgba(14, 23, 35, 0.88)',
  borderBottom: '1px solid rgba(97, 166, 232, 0.24)',
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  scrollbarWidth: 'none',
});

globalStyle('.accordion-item:last-child', {
  borderBottom: 'none',
});

globalStyle('.accordion-item[data-expanded]', {
  scrollbarWidth: 'thin',
  flex: 1,
  minHeight: 0,
});

globalStyle('.accordion-trigger', {
  boxSizing: 'border-box',
  width: '100%',
  minWidth: 0,
  overflowWrap: 'anywhere',
  flex: 1,
  padding: `${vars.spacing.sm} ${vars.spacing.md}`,
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: vars.spacing.sm,
  border: 'none',
  background: 'rgba(18, 29, 44, 0.95)',
  color: vars.colors.text,
  fontFamily: vars.typography.fontFamily,
  fontSize: vars.typography.fontSize,
  fontWeight: 600,
  letterSpacing: '0.03em',
  cursor: 'pointer',
  outline: 'none',
  transition: `background ${vars.motion.fast} ${vars.motion.easeOut}`,
});

globalStyle('.accordion-trigger:hover', {
  background: 'rgba(26, 43, 64, 0.97)',
});

globalStyle(
  '.accordion-trigger[data-expanded], .accordion-item[data-expanded] > .accordion-header-row > .accordion-actions',
  {
    background:
      'linear-gradient(180deg, rgba(29, 49, 74, 0.97), rgba(19, 34, 53, 0.97))',
    color: '#F4FAFF',
  },
);

globalStyle('.accordion-trigger:focus-visible', {
  boxShadow: vars.effects.focusRing,
});

globalStyle('.accordion-content', {
  overflowY: 'auto',
  flex: 1,
  minHeight: 0,
  background: 'rgba(11, 18, 28, 0.86)',
  transition: 'height 0.3s ease',
});

/**
 * Stack layout: natural-height sections, no per-section scrolling. The
 * accordion grows with its content and leaves scrolling to the parent.
 */
globalStyle('.zylem-accordion--stack', {
  height: 'auto',
  flex: 'none',
});

globalStyle('.zylem-accordion--stack .accordion-item[data-expanded]', {
  flex: 'none',
});

// The parent scrolls, so headers must not pin over the sections above them.
globalStyle('.zylem-accordion--stack .accordion-header, .zylem-accordion--stack .accordion-header-row', {
  position: 'static',
});

globalStyle('.zylem-accordion--stack .accordion-content', {
  flex: 'none',
  overflow: 'visible',
});

globalStyle('.accordion-chevron', {
  width: '16px',
  height: '16px',
  flexShrink: 0,
  stroke: 'currentColor',
  color: vars.colors.textSecondary,
  transition: `transform ${vars.motion.normal} ${vars.motion.easeOut}`,
});

globalStyle('.accordion-trigger[data-expanded] .accordion-chevron', {
  transform: 'rotate(180deg)',
  color: '#F4FAFF',
});

globalStyle('.panel-content', {
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.md,
  padding: vars.spacing.md,
  color: vars.colors.text,
});
