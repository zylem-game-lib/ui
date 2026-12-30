import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WizardDialog, type WizardStep } from '../src/components/WizardDialog/WizardDialog';

afterEach(cleanup);

const steps: WizardStep[] = [
  { id: 'template', label: 'Template', view: () => <p>Pick a starter</p> },
  { id: 'details', label: 'Details', view: () => <p>Name your project</p> },
  { id: 'review', label: 'Review', view: () => <p>Check your choices</p> },
];

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;

describe('WizardDialog', () => {
  it('shows one view at a time and identifies the current step', () => {
    render(() => (
      <WizardDialog open title="New project" steps={steps} onOpenChange={vi.fn()} onFinish={vi.fn()} />
    ));

    expect(screen.getByRole('dialog', { name: 'New project' })).toBeTruthy();
    expect(screen.getByRole('listitem', { current: 'step' }).textContent).toContain('Template');
    expect(screen.getByText('Pick a starter')).toBeTruthy();
    expect(screen.queryByText('Name your project')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Back' })).toBeNull();

    fireEvent.click(button('Next'));
    expect(screen.getByRole('listitem', { current: 'step' }).textContent).toContain('Details');
    expect(screen.getByText('Name your project')).toBeTruthy();
    expect(screen.queryByText('Pick a starter')).toBeNull();

    fireEvent.click(button('Back'));
    expect(screen.getByText('Pick a starter')).toBeTruthy();
  });

  it('finishes only on the last step and lets the owner close after saving', () => {
    const onFinish = vi.fn();
    const onOpenChange = vi.fn();
    render(() => (
      <WizardDialog
        open
        title="New project"
        steps={steps}
        onOpenChange={onOpenChange}
        finishLabel="Create project"
        onFinish={onFinish}
      />
    ));

    fireEvent.click(button('Next'));
    fireEvent.click(button('Next'));
    expect(onFinish).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    fireEvent.click(button('Create project'));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByText('Check your choices')).toBeTruthy();
  });

  it('gates button and form submission and keeps the draft when going back', () => {
    const [name, setName] = createSignal('');
    const details: WizardStep = {
      id: 'details',
      label: 'Details',
      canAdvance: () => name().trim().length > 0,
      view: () => (
        <input aria-label="Name" value={name()} onInput={(e) => setName(e.currentTarget.value)} />
      ),
    };
    const onFinish = vi.fn();
    render(() => (
      <WizardDialog
        open
        title="New project"
        steps={[details, steps[2]]}
        onOpenChange={vi.fn()}
        onFinish={onFinish}
      />
    ));

    const input = screen.getByRole('textbox');
    expect(button('Next').disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form'));
    expect(screen.queryByText('Check your choices')).toBeNull();

    fireEvent.input(input, { target: { value: 'Skyfall' } });
    expect(button('Next').disabled).toBe(false);
    fireEvent.submit(screen.getByRole('form'));
    expect(button('Finish')).toBeTruthy();
    fireEvent.click(button('Back'));
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('Skyfall');
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('returns to the first view after cancellation, Escape, or the window close control', () => {
    const [open, setOpen] = createSignal(true);
    const onFinish = vi.fn();
    render(() => (
      <WizardDialog
        open={open()}
        title="New project"
        steps={steps}
        onOpenChange={setOpen}
        onFinish={onFinish}
      />
    ));

    for (const dismiss of [
      () => fireEvent.click(button('Cancel')),
      () => screen.getByRole('dialog').dispatchEvent(new Event('cancel', { cancelable: true })),
      () => fireEvent.click(button('Close dialog')),
    ]) {
      fireEvent.click(button('Next'));
      dismiss();
      expect(screen.queryByRole('dialog')).toBeNull();
      setOpen(true);
      expect(screen.getByText('Pick a starter')).toBeTruthy();
    }
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('blocks changes, duplicate submission, and dismissal while the owner is saving', () => {
    const [busy, setBusy] = createSignal(false);
    const onFinish = vi.fn(() => setBusy(true));
    const onOpenChange = vi.fn();
    render(() => (
      <WizardDialog
        open
        title="New project"
        steps={steps}
        onOpenChange={onOpenChange}
        onFinish={onFinish}
        busy={busy()}
      />
    ));
    fireEvent.click(button('Next'));
    fireEvent.click(button('Next'));
    fireEvent.click(button('Finish'));

    const dialog = screen.getByRole('dialog');
    expect(button('Cancel').disabled).toBe(true);
    expect(button('Back').disabled).toBe(true);
    expect(button('Finish').disabled).toBe(true);
    expect(screen.queryByRole('button', { name: 'Close dialog' })).toBeNull();
    expect(screen.getByRole('form').inert).toBe(true);
    expect(screen.getByRole('status').textContent).toContain('Working');
    fireEvent.submit(screen.getByRole('form'));
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onFinish).toHaveBeenCalledOnce();

    setBusy(false);
    expect(screen.getByRole('form').inert).toBe(false);
    expect(screen.getByRole('status').textContent).toBe('Step 3 of 3');
    fireEvent.click(button('Back'));
    expect(screen.getByText('Name your project')).toBeTruthy();
  });

  it('only lets users jump to completed steps, with focus following the active view', async () => {
    render(() => (
      <WizardDialog open title="New project" steps={steps} onOpenChange={vi.fn()} onFinish={vi.fn()} />
    ));

    expect(screen.queryByRole('button', { name: 'Review' })).toBeNull();
    fireEvent.click(button('Next'));
    fireEvent.click(button('Next'));
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole('form', { name: 'Review' }));

    fireEvent.click(button('Template'));
    await Promise.resolve();
    expect(document.activeElement).toBe(screen.getByRole('form', { name: 'Template' }));
    expect(screen.queryByRole('button', { name: 'Details' })).toBeNull();
  });

  it('waits for steps and focuses the requested field in a single gated view', async () => {
    const [available, setAvailable] = createSignal<WizardStep[]>([]);
    const onFinish = vi.fn();
    render(() => (
      <WizardDialog
        open
        title="New project"
        steps={available()}
        onOpenChange={vi.fn()}
        onFinish={onFinish}
      />
    ));
    expect(screen.queryByRole('dialog')).toBeNull();
    setAvailable([
      {
        id: 'name',
        label: 'Name',
        view: () => <input aria-label="Name" autofocus />,
        canAdvance: () => false,
      },
    ]);
    await Promise.resolve();
    expect(screen.getByRole('status').textContent).toBe('Step 1 of 1');
    expect(document.activeElement).toBe(screen.getByRole('textbox'));
    expect(button('Finish').disabled).toBe(true);
    fireEvent.submit(screen.getByRole('form'));
    expect(onFinish).not.toHaveBeenCalled();
  });
});
