import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SettingsFormValues } from '../../lib/settingsSchema';
import { SettingsForm } from './SettingsForm';

const defaults: SettingsFormValues = {
  fullName: 'Alex Morgan',
  email: 'alex@example.com',
  storeName: 'Northwind Goods',
  website: '',
  bio: '',
  orderEmails: true,
  weeklyReport: false,
  simulateErrors: false,
};

function renderForm(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  render(<SettingsForm defaultValues={defaults} onSubmit={onSubmit} />);
  return { onSubmit, user: userEvent.setup() };
}

const saveButton = () => screen.getByRole('button', { name: /save changes/i });

describe('SettingsForm', () => {
  it('disables saving until something changes', async () => {
    const { user } = renderForm();
    expect(saveButton()).toBeDisabled();

    await user.click(screen.getByLabelText('Send a weekly summary report'));
    expect(saveButton()).toBeEnabled();
  });

  it('shows an error when the name is too short and does not submit', async () => {
    const { user, onSubmit } = renderForm();
    const name = screen.getByLabelText('Full name');

    await user.clear(name);
    await user.type(name, 'A');
    await user.click(saveButton());

    expect(await screen.findByText('Name must be at least 2 characters.')).toBeInTheDocument();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveAccessibleDescription('Name must be at least 2 characters.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('validates the email address', async () => {
    const { user } = renderForm();
    const email = screen.getByLabelText('Email');

    await user.clear(email);
    await user.tab(); // validation runs on blur
    expect(await screen.findByText('Email is required.')).toBeInTheDocument();

    await user.type(email, 'not-an-email');
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
  });

  it('validates the optional website and the bio length', async () => {
    const { user, onSubmit } = renderForm();

    await user.type(screen.getByLabelText('Website (optional)'), 'example');
    await user.type(screen.getByLabelText('Short bio'), 'x'.repeat(161));
    await user.click(saveButton());

    expect(await screen.findByText('Enter a full URL starting with http:// or https://')).toBeInTheDocument();
    expect(screen.getByText('Bio must be 160 characters or fewer.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid values and confirms the save', async () => {
    const { user, onSubmit } = renderForm();
    const name = screen.getByLabelText('Full name');

    await user.clear(name);
    await user.type(name, '  Jamie Lee  ');
    await user.type(screen.getByLabelText('Website (optional)'), 'https://jamie.dev');
    await user.click(saveButton());

    expect(await screen.findByText('Settings saved.')).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    // Zod trims whitespace before the values reach onSubmit.
    expect(onSubmit.mock.calls[0][0]).toEqual({
      ...defaults,
      fullName: 'Jamie Lee',
      website: 'https://jamie.dev',
    });
    expect(saveButton()).toBeDisabled();
  });

  it('shows an error message when saving fails', async () => {
    const { user } = renderForm(vi.fn().mockRejectedValue(new Error('Network down')));

    await user.click(screen.getByLabelText('Email me about new orders'));
    await user.click(saveButton());

    expect(await screen.findByText('Could not save settings. Please try again.')).toBeInTheDocument();
  });
});
