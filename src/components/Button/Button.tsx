import { Show, splitProps, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';

export type ButtonVariant = 'default' | 'primary' | 'active' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export type ButtonProps = {
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  /** Icon drawn before the label. Omitted, the button is label only. */
  icon?: JSX.Element | undefined;
} & (
  | (JSX.ButtonHTMLAttributes<HTMLButtonElement> & {
      as?: 'button';
      /** Checkbox-like toggle. Pass false while off to retain aria-pressed. */
      on?: boolean | undefined;
      download?: never;
      href?: never;
    })
  | (Omit<JSX.AnchorHTMLAttributes<HTMLAnchorElement>, 'download'> & {
      /** Native link for router navigation or file downloads. */
      as: 'a';
      download?: string | boolean | undefined;
      /** Temporarily remove the destination and skip click handlers. */
      disabled?: boolean | undefined;
      on?: never;
    })
);

/**
 * HyperGlass button: squared Aqua-like bevel with glass depth. Variants map
 * to the Zylem palette — `active` for live/run actions, `on` for a toggle
 * that is switched on, `danger` for destructive actions, `ghost` for
 * low-emphasis chrome.
 *
 * Styling lives on the global `.zylem-button` class (bundled in
 * `@zylem/ui/styles.css`), selected via `data-variant` / `data-size`.
 */
export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, [
    'as', 'variant', 'size', 'class', 'children', 'icon', 'on', 'href', 'download', 'disabled',
  ]);
  const disabledLink = () => local.as === 'a' && local.disabled;
  const download = () => {
    if (disabledLink() || local.download === false) return undefined;
    return local.download === true ? '' : local.download;
  };
  return (
    <Dynamic
      component={local.as ?? 'button'}
      type={local.as === 'a' ? undefined : 'button'}
      disabled={local.as === 'a' ? undefined : local.disabled}
      href={disabledLink() ? undefined : local.href}
      download={download()}
      class={local.class ? `zylem-button ${local.class}` : 'zylem-button'}
      data-variant={local.variant ?? 'default'}
      data-size={local.size ?? 'md'}
      {...rest}
      {...(disabledLink() && {
        role: 'link' as const,
        'aria-disabled': true,
        'data-disabled': '',
        tabIndex: -1,
        onClick: (event: MouseEvent) => event.preventDefault(),
      })}
      data-on={local.on ? '' : undefined}
      aria-pressed={local.on === undefined ? undefined : local.on}
    >
      <Show when={local.icon}>
        <span class="zylem-button-icon" aria-hidden="true">
          {local.icon}
        </span>
      </Show>
      {local.children}
    </Dynamic>
  );
}
