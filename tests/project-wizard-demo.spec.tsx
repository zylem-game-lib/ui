import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library';
import { afterEach, expect, it } from 'vitest';
import { ProjectWizardDemo } from '../showcase/src/demos/ProjectWizardDemo';

afterEach(cleanup);

it('previews a project using the chosen template and validated details', () => {
  render(() => <ProjectWizardDemo />);
  const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

  click('New project');
  click(/2D Platformer/);
  click('Next');
  const name = screen.getByRole('textbox', { name: 'Project name' });
  fireEvent.input(name, { target: { value: '  ' } });
  expect(screen.getByText('Give your project a name.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Next' }).hasAttribute('disabled')).toBe(true);
  fireEvent.input(name, { target: { value: '  Cloud hop  ' } });
  fireEvent.input(screen.getByRole('textbox', { name: /Description/ }), {
    target: { value: 'Race the rain.' },
  });
  click('Next');
  expect(screen.getByText('Cloud hop')).toBeTruthy();
  expect(screen.getByText('Race the rain.')).toBeTruthy();
  click('Create project');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(screen.getByRole('status').textContent).toContain('Cloud hop');
  expect(screen.getByRole('status').textContent).toContain('2D Platformer');
});
