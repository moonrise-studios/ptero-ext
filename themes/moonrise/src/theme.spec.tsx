import { afterEach, expect, test } from 'vitest';
import { fireEvent, within } from '@testing-library/react';
import { createTestServerCard, renderView, type RenderedView } from '@pterodactyl/sdk/testing';
import theme from './theme';

const themes = [theme];
let rendered: RenderedView | undefined;
afterEach(() => {
    rendered?.unmount();
    rendered = undefined;
});

test.each(['layout.app', 'layout.auth'] as const)('%s links to the latest Moonrise Servers docs', layout => {
    rendered = renderView(layout, { themes });
    const link = within(rendered.container).getByRole('link', { name: 'Documentation' });
    expect(link.getAttribute('href')).toBe('https://docs.moonrise.gg/docs/moonrise-servers');
    expect(link.getAttribute('target')).toBe('_blank');
});

// SDK strict rendering checks each fixture for lost extension slots and rendering failures.
test.each(['user', 'admin', 'accountArea', 'serverArea', 'adminArea', 'logo'])('navigation in %s', fixture => {
    rendered = renderView('layout.app', { themes, fixture });
    const ui = within(rendered.container);
    expect(ui.getByRole('main')).toBeTruthy();
    const profile = ui.getByRole('link', { name: /Account Settings/ });
    expect(profile.getAttribute('href')).toBe('/account');
    expect(profile.closest('.mr-profile')).toBeTruthy();
    expect(ui.getByRole('button', { name: 'Sign out' }).closest('a')).toBeNull();
    expect(ui.getByRole('navigation', { name: 'Main' }).textContent).not.toContain('Account Settings');
    const menu = ui.getByRole('button', { name: 'Menu' });
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
});

test('dashboard renders the profile and panel alert slots along with server details', () => {
    rendered = renderView('dashboard.serverList', {
        themes, fixture: 'servers',
        slots: {
            'dashboard.before': () => <div>Profile and alerts</div>,
            'dashboard.serverRow.name.after': () => <span>Server badge</span>,
        },
    });
    expect(rendered.container.textContent).toContain('Profile and alerts');
    expect(rendered.container.textContent).toContain('Server badge');
    expect(rendered.container.querySelector('.mr-metrics')).toBeTruthy();
});

test.each(['running', 'offline', 'suspended', 'loading'])('server state %s', fixture => {
    rendered = renderView('dashboard.serverCard', { themes, fixture });
    expect(rendered.container.querySelector('.mr-status')?.getAttribute('data-power')).toBe(fixture);
    expect(rendered.container.querySelectorAll('.mr-usage').length).toBe(['running', 'offline'].includes(fixture) ? 3 : 0);
});

test('usage preserves the value when over the limit and skips a meter for unlimited CPU', () => {
    const model = createTestServerCard();
    if (model.state.kind !== 'ready') throw new Error('Expected ready fixture');
    const state = {
        ...model.state,
        cpu: { ...model.state.cpu, limit: 0 },
        memory: { value: 2048, limit: 1024, alarm: 'danger' as const },
    };
    rendered = renderView('dashboard.serverCard', { themes, model: { ...model, state } });
    expect(rendered.container.textContent).toContain('Unlimited');
    expect(rendered.container.querySelector('.mr-usage:first-child .mr-track')).toBeNull();
    expect(rendered.container.querySelector<HTMLElement>('[data-alarm="danger"] .mr-track div')?.style.width).toBe('100%');
});

test.each(['default', 'invalid', 'submitting'])('login form %s', fixture => {
    rendered = renderView('page.auth.login', {
        themes, fixture, slots: { 'auth.login.form.after': () => <span>Extra sign-in method</span> },
    });
    const { container } = rendered;
    expect(container.textContent).toContain('Extra sign-in method');
    expect(within(container).getByLabelText('Password').getAttribute('type')).toBe('password');
    if (fixture === 'invalid') expect(container.querySelector('[aria-invalid="true"]')).toBeTruthy();
    if (fixture === 'submitting') expect(container.querySelector('button[type="submit"]:disabled')).toBeTruthy();
});

test.each([
    ['page.auth.checkpoint', 'code', 'Authentication code'],
    ['page.auth.checkpoint', 'recovery', 'Recovery code'],
    ['page.auth.password', 'invalid', 'Email'],
    ['page.auth.passwordReset', 'mismatch', 'Confirm new password'],
] as const)('%s / %s keeps the panel fields', (name, fixture, label) => {
    rendered = renderView(name, { themes, fixture });
    expect(within(rendered.container).getByLabelText(label)).toBeTruthy();
});

test.each(['default', 'installing', 'maintenance'])('console %s keeps the terminal and extension slots', fixture => {
    rendered = renderView('page.server.console', {
        themes, fixture,
        slots: {
            'server.console.before': () => <div>Hosting check-in</div>,
            'server.console.after': () => <div>After console</div>,
        },
    });
    expect(rendered.container.textContent).toContain('Hosting check-in');
    expect(rendered.container.querySelector('.mr-terminal')).toBeTruthy();
    expect(rendered.container.textContent).toContain('After console');
});
