import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { settingsSchema, type SettingsFormValues } from '../../lib/settingsSchema';

interface SettingsFormProps {
  defaultValues: SettingsFormValues;
  onSubmit: (values: SettingsFormValues) => Promise<unknown>;
}

type SaveStatus = 'idle' | 'saved' | 'failed';

export function SettingsForm({ defaultValues, onSubmit }: SettingsFormProps) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues,
    mode: 'onTouched',
  });

  const bioLength = useWatch({ control, name: 'bio' })?.length ?? 0;

  const submit = handleSubmit(async (values) => {
    setSaveStatus('idle');
    try {
      await onSubmit(values);
      reset(values); // the saved values become the new "clean" state
      setSaveStatus('saved');
    } catch {
      setSaveStatus('failed');
    }
  });

  /** Accessible wiring for an input: invalid state + link to its error message. */
  const fieldA11y = (name: keyof SettingsFormValues) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <Section title="Profile" description="How you appear to your team.">
        <Field id="fullName" label="Full name" error={errors.fullName?.message}>
          <input id="fullName" className="input" autoComplete="name" {...register('fullName')} {...fieldA11y('fullName')} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <input
            id="email"
            type="email"
            className="input"
            autoComplete="email"
            {...register('email')}
            {...fieldA11y('email')}
          />
        </Field>
        <Field
          id="bio"
          label="Short bio"
          hint={`${bioLength}/160 characters`}
          error={errors.bio?.message}
          className="sm:col-span-2"
        >
          <textarea id="bio" rows={3} className="input" {...register('bio')} {...fieldA11y('bio')} />
        </Field>
      </Section>

      <Section title="Store" description="Public information about your shop.">
        <Field id="storeName" label="Store name" error={errors.storeName?.message}>
          <input id="storeName" className="input" {...register('storeName')} {...fieldA11y('storeName')} />
        </Field>
        <Field id="website" label="Website (optional)" error={errors.website?.message}>
          <input
            id="website"
            type="url"
            className="input"
            placeholder="https://example.com"
            {...register('website')}
            {...fieldA11y('website')}
          />
        </Field>
      </Section>

      <Section title="Preferences">
        <fieldset className="space-y-3 sm:col-span-2">
          <legend className="sr-only">Notifications and developer options</legend>
          <Checkbox
            id="orderEmails"
            label="Email me about new orders"
            {...register('orderEmails')}
          />
          <Checkbox id="weeklyReport" label="Send a weekly summary report" {...register('weeklyReport')} />
          <Checkbox
            id="simulateErrors"
            label="Simulate API errors"
            description="Makes ~30% of data requests fail so you can see the error and retry states."
            {...register('simulateErrors')}
          />
        </fieldset>
      </Section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Saving…' : 'Save changes'}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={isSubmitting || !isDirty}
          onClick={() => {
            reset();
            setSaveStatus('idle');
          }}
        >
          Discard
        </button>
        <p role="status" className="text-sm">
          {saveStatus === 'saved' && !isDirty && (
            <span className="text-emerald-700 dark:text-emerald-400">Settings saved.</span>
          )}
          {saveStatus === 'failed' && (
            <span className="text-red-700 dark:text-red-400">Could not save settings. Please try again.</span>
          )}
        </p>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3 dark:border-gray-800 dark:bg-gray-900">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">{children}</div>
    </section>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

function Field({ id, label, error, hint, className = '', children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  );
}

interface CheckboxProps extends React.ComponentProps<'input'> {
  id: string;
  label: string;
  description?: string;
}

function Checkbox({ id, label, description, ...inputProps }: CheckboxProps) {
  return (
    <div className="flex gap-3">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-4 rounded border-gray-300 accent-purple-600"
        aria-describedby={description ? `${id}-description` : undefined}
        {...inputProps}
      />
      <div className="text-sm">
        <label htmlFor={id} className="font-medium text-gray-700 dark:text-gray-200">
          {label}
        </label>
        {description && (
          <p id={`${id}-description`} className="text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
