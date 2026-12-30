import { globalStyle } from '@vanilla-extract/css';
import { vars } from '../../theme.css';

globalStyle('.zylem-menubar', {
	display: 'flex',
	alignItems: 'center',
	gap: '2px',
	minWidth: 0,
});

// Flat chrome (see DESIGN.md): transparent at rest, a tint on hover and a
// stronger tint while the menu is open. No gloss, so the bar's glossy title
// surfaces and primary buttons stay the focal points.
const menuControl = ':is(.zylem-menubar-trigger, .zylem-menu-tab)';

globalStyle(menuControl, {
	display: 'inline-flex',
	alignItems: 'center',
	gap: vars.spacing.xs,
	padding: `${vars.spacing.xs} ${vars.spacing.sm}`,
	border: '1px solid transparent',
	borderRadius: vars.radii.button,
	background: 'transparent',
	color: vars.colors.text,
	fontFamily: vars.typography.fontFamily,
	fontSize: `calc(${vars.typography.fontSize} - 1px)`,
	fontWeight: 600,
	letterSpacing: '0.02em',
	lineHeight: 1.2,
	cursor: 'pointer',
	userSelect: 'none',
	outline: 'none',
	transition: `background ${vars.motion.fast} ${vars.motion.easeOut}, color ${vars.motion.fast} ${vars.motion.easeOut}`,
});

globalStyle(`${menuControl}:not([data-disabled]):hover`, {
	background: 'rgba(97, 166, 232, 0.12)',
	color: vars.colors.text,
});

globalStyle('.zylem-menubar-trigger[data-expanded]', {
	background: 'rgba(97, 166, 232, 0.22)',
	borderColor: 'rgba(97, 166, 232, 0.35)',
	color: '#F4FAFF',
});

globalStyle(`${menuControl}:focus-visible`, {
	boxShadow: vars.effects.focusRing,
});

globalStyle(`${menuControl}[data-disabled]`, {
	opacity: 0.45,
	cursor: 'not-allowed',
});

// A persistent page indicator distinguishes navigation from transient menu triggers.
globalStyle('.zylem-menu-tab', {
	position: 'relative',
	justifyContent: 'center',
	padding: `6px ${vars.spacing.md}`,
	textDecoration: 'none',
	whiteSpace: 'nowrap',
});

globalStyle('.zylem-menu-tab[aria-current="page"]', {
	color: '#F4FAFF',
	background: 'rgba(97, 166, 232, 0.22)',
});

globalStyle('.zylem-menu-tab[aria-current="page"]::after', {
	content: '""',
	position: 'absolute',
	insetInline: vars.spacing.sm,
	bottom: 0,
	height: '2px',
	borderRadius: '2px',
	background: vars.colors.on,
	boxShadow: '0 0 6px rgba(46, 231, 255, 0.55)',
});
