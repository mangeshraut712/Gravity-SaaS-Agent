// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import Demo from '../../../apps/dashboard/src/app/demo/page';

it('counts handoffs, compares plans without losing usage and resets the sample workspace', () => {
    render(<Demo />);
    fireEvent.click(screen.getByRole('button', { name: /talk to a person/ }));
    expect(screen.getByRole('log').textContent).toContain('No ticket');
    expect(screen.getByText('Handoff requests: 1')).toBeTruthy();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'business' } });
    expect(screen.getByRole('status').textContent).toContain('1 / 1,000,000');
    const order = screen.getByRole('button', { name: /Where is my order/ });
    for (let i = 0; i < 100; i++) fireEvent.click(order);
    expect(screen.getByRole('log').children).toHaveLength(3);
    expect(screen.getByText('Handoff requests: 1')).toBeTruthy();
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'free' } });
    expect(order.hasAttribute('disabled')).toBe(true);
    expect(screen.getByRole('status').textContent).toContain('101 / 100');
    fireEvent.click(screen.getByText('Reset demo'));
    expect(screen.getByRole('status').textContent).toContain('0 / 100');
    expect(screen.getByRole('log').textContent).toBe('');
});
