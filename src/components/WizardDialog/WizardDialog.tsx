import Check from 'lucide-solid/icons/check';
import ChevronLeft from 'lucide-solid/icons/chevron-left';
import ChevronRight from 'lucide-solid/icons/chevron-right';
import { createMemo, createSignal, createUniqueId, For, type JSX, Show } from 'solid-js';
import { Button } from '../Button/Button';
import { Dialog, type DialogSize } from '../Dialog/Dialog';

export interface WizardStep {
  /** Stable and unique within this wizard. */
  id: string;
  label: string;
  /** Reactive gate for both Next and Finish. */
  canAdvance?: () => boolean;
  /** Mounted inside a form only while active. Keep draft values in the caller. */
  view: () => JSX.Element;
}

export interface WizardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: JSX.Element;
  subtitle?: JSX.Element;
  size?: DialogSize;
  class?: string;
  steps: readonly WizardStep[];
  nextLabel?: string;
  finishLabel?: string;
  /** Lock the view, navigation and dismissal while saving. */
  busy?: boolean;
  /** The owner closes the wizard when its final action succeeds. */
  onFinish: () => void;
}

/**
 * A linear dialog with a numbered step list. Completed steps can be revisited.
 * Submitting a view advances it, or calls onFinish on the last step.
 */
export function WizardDialog(props: WizardDialogProps) {
  return (
    <Show when={props.open && props.steps.length > 0}>
      <WizardSession {...props} />
    </Show>
  );
}

/** A fresh navigation state for each opening, including after an external close. */
function WizardSession(props: WizardDialogProps) {
  const formId = createUniqueId();
  const [stepId, setStepId] = createSignal(props.steps[0]?.id ?? '');
  const index = createMemo(() =>
    Math.max(0, props.steps.findIndex((step) => step.id === stepId())),
  );
  const current = () => props.steps[index()];
  const last = () => index() === props.steps.length - 1;
  const canAdvance = () => !props.busy && (current()?.canAdvance?.() ?? true);
  const advance = (event: SubmitEvent) => {
    event.preventDefault();
    if (!canAdvance()) return;
    if (last()) props.onFinish();
    else {
      const next = props.steps[index() + 1];
      if (next) setStepId(next.id);
    }
  };

  return (
    <Dialog
      open
      dismissible={!props.busy}
      onOpenChange={props.onOpenChange}
      title={props.title}
      subtitle={props.subtitle}
      size={props.size ?? 'lg'}
      class={props.class ? `zylem-wizard ${props.class}` : 'zylem-wizard'}
      bodyClass="zylem-wizard-body"
      headerExtra={
        <span class="zylem-wizard-count" role="status">
          {props.busy ? 'Working…' : `Step ${index() + 1} of ${props.steps.length}`}
        </span>
      }
      footer={
        <>
          <Button variant="ghost" disabled={props.busy} onClick={() => props.onOpenChange(false)}>
            Cancel
          </Button>
          <Show when={index() > 0}>
            <Button
              icon={<ChevronLeft />}
              disabled={props.busy}
              onClick={() => {
                const previous = props.steps[index() - 1];
                if (previous) setStepId(previous.id);
              }}
            >
              Back
            </Button>
          </Show>
          <Button variant="primary" type="submit" form={formId} disabled={!canAdvance()}>
            <Show when={!last()} fallback={props.finishLabel ?? 'Finish'}>
              {props.nextLabel ?? 'Next'}
              <ChevronRight aria-hidden="true" />
            </Show>
          </Button>
        </>
      }
    >
      <ol class="zylem-wizard-steps" aria-label="Steps">
        <For each={props.steps}>
          {(step, i) => (
            <li aria-current={i() === index() ? 'step' : undefined}>
              <Show
                when={i() < index()}
                fallback={
                  <span class="zylem-wizard-step">
                    <span class="zylem-wizard-marker" aria-hidden="true">{i() + 1}</span>
                    <span class="zylem-wizard-label">{step.label}</span>
                  </span>
                }
              >
                <button
                  type="button"
                  class="zylem-wizard-step"
                  disabled={props.busy}
                  onClick={() => setStepId(step.id)}
                >
                  <span class="zylem-wizard-marker" aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <span class="zylem-wizard-label">{step.label}</span>
                </button>
              </Show>
            </li>
          )}
        </For>
      </ol>
      <Show when={current()} keyed>
        {(step) => (
          <form
            id={formId}
            class="zylem-wizard-view zylem-scroll"
            aria-label={step.label}
            inert={props.busy}
            onSubmit={advance}
            tabIndex={-1}
            ref={(form) => {
              // Wait until the native dialog is open and the view is in the document.
              queueMicrotask(() => (form.querySelector<HTMLElement>('[autofocus]') ?? form).focus());
            }}
          >
            {step.view()}
          </form>
        )}
      </Show>
    </Dialog>
  );
}
