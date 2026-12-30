import Check from 'lucide-solid/icons/check';
import Plus from 'lucide-solid/icons/plus';
import { createSignal, For, Show } from 'solid-js';
import {
  Button,
  Card,
  Checkbox,
  TextField,
  WizardDialog,
  type WizardStep,
} from '../../../src/components';
import empty from './templates/empty.svg';
import platformer from './templates/platformer.svg';
import space from './templates/space.svg';

const templates = [
  { title: 'Empty', art: empty, description: 'Start with a single object and a blank scene.' },
  { title: '2D Platformer', art: platformer, description: 'Run, jump, and collect coins in a side view.' },
  { title: 'Space Shooter', art: space, description: 'Pilot a ship through a field of asteroids.' },
];

export function ProjectWizardDemo() {
  const [open, setOpen] = createSignal(false);
  const [result, setResult] = createSignal('');
  const [template, setTemplate] = createSignal(templates[0]);
  const [name, setName] = createSignal('');
  const [description, setDescription] = createSignal('');
  const [generate, setGenerate] = createSignal(false);

  const start = () => {
    setTemplate(templates[0]);
    setName('My new project');
    setDescription('');
    setGenerate(false);
    setOpen(true);
  };

  const nameError = () => {
    if (!name().trim()) return 'Give your project a name.';
    if (name().trim().length > 120) return 'Use up to 120 characters.';
  };
  const descriptionError = () =>
    description().trim().length > 1000 ? 'Use up to 1,000 characters.' : undefined;

  const steps: WizardStep[] = [
    {
      id: 'template',
      label: 'Template',
      view: () => (
        <>
          <h3>Choose a starter template</h3>
          <div class="project-templates">
            <For each={templates}>
              {(item) => (
                <Card
                  interactive
                  selected={template() === item}
                  onClick={() => setTemplate(item)}
                  media={<img src={item.art} alt="" />}
                  headingLevel={4}
                  title={
                    <>
                      {item.title}
                      <Show when={template() === item}>
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                      </Show>
                    </>
                  }
                  description={item.description}
                />
              )}
            </For>
          </div>
        </>
      ),
    },
    {
      id: 'details',
      label: 'Details',
      canAdvance: () => !nameError() && !descriptionError(),
      view: () => (
        <>
          <h3>Project details</h3>
          <TextField
            label="Project name"
            value={name()}
            onChange={setName}
            error={nameError()}
            required
            autofocus
          />
          <TextField
            label="Description (optional)"
            placeholder="What will players do in your game?"
            value={description()}
            onChange={setDescription}
            error={descriptionError()}
            multiline
            rows={3}
          />
        </>
      ),
    },
    {
      id: 'review',
      label: 'Review',
      view: () => (
        <>
          <h3>Review your project</h3>
          <div class="project-review">
            <img src={template().art} alt="" />
            <div>
              <h4>{name().trim()}</h4>
              <span>{template().title} template</span>
              <Show when={description().trim()}>
                <p>{description().trim()}</p>
                <Checkbox
                  label="Draft a game spec from the description"
                  checked={generate()}
                  onChange={setGenerate}
                />
              </Show>
            </div>
          </div>
        </>
      ),
    },
  ];

  return (
    <>
      <h3>Project wizard</h3>
      <div class="demo-container project-wizard-demo">
        <Button variant="primary" icon={<Plus />} onClick={start}>
          New project
        </Button>
        <span role="status">{result() || 'Try the setup flow without saving a project.'}</span>
      </div>
      <WizardDialog
        class="project-wizard"
        open={open()}
        onOpenChange={setOpen}
        title="New project"
        steps={steps}
        finishLabel="Create project"
        onFinish={() => {
          const spec = generate() && description().trim() ? ' with a game spec' : '';
          setResult(`Previewed “${name().trim()}” using ${template().title}${spec}.`);
          setOpen(false);
        }}
      />
    </>
  );
}
