// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getByRole } from '@testing-library/react';
import { expect, it } from 'vitest';

it('labels the request slider independently of its changing output', () => {
  const html = readFileSync(resolve('docs/index.html'), 'utf8');
  const page = new DOMParser().parseFromString(html, 'text/html');
  document.body.replaceChildren(...page.body.children);
  const slider = () => getByRole(document.body, 'slider', { name: 'Requests per minute' });
  const control = slider();
  document.querySelector('output')!.textContent = '1200';
  expect(slider()).toBe(control);
});
