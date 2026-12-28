// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Demo from '../../../apps/dashboard/src/app/demo/page';

afterEach(cleanup);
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

it('reveals the focused question after the log grows without moving a different focus', () => {
    render(<Demo />);
    const question = screen.getByRole('button', { name: /talk to a person/ });
    const scroll = vi.fn();
    question.scrollIntoView = scroll;
    question.focus();
    fireEvent.click(question);
    expect(scroll).toHaveBeenCalledWith({ block: 'nearest', behavior: 'instant' });
    const plans = screen.getByRole('combobox');
    plans.focus();
    fireEvent.click(question);
    expect(document.activeElement).toBe(plans);
    expect(scroll).toHaveBeenCalledTimes(1);
});

it('moves keyboard focus to the usage status when the final question becomes disabled', () => {
    render(<Demo />);
    const question = screen.getByRole('button', { name: /talk to a person/ });
    const reveal = vi.fn();
    screen.getByRole('status').scrollIntoView = reveal;
    question.scrollIntoView = vi.fn();
    question.focus();
    for (let i = 0; i < 99; i++) fireEvent.click(question);
    expect(document.activeElement).toBe(question);
    fireEvent.click(question);
    expect(reveal).toHaveBeenCalledWith({ block: "nearest", behavior: "instant" });
    expect(question.hasAttribute('disabled')).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole('status'));
    expect(screen.getByRole('status').textContent).toContain('Limit reached');
});

it('restores focus when disabling the last question blurs it before layout', () => {
    render(<Demo />);
    const question = screen.getByRole('button', { name: /talk to a person/ });
    question.scrollIntoView = vi.fn();
    const status = screen.getByRole('status');
    status.scrollIntoView = vi.fn();
    question.focus();
    for (let i = 0; i < 99; i++) fireEvent.click(question);

    // Simulate synchronous focus loss, which jsdom does not model for disabled buttons.
    const setAttribute = question.setAttribute.bind(question);
    vi.spyOn(question, 'setAttribute').mockImplementation((name, value) => {
        if (name === 'disabled') question.blur();
        setAttribute(name, value);
    });
    fireEvent.click(question);
    expect(document.activeElement).toBe(status);
    expect(status.scrollIntoView).toHaveBeenCalledTimes(1);
});
