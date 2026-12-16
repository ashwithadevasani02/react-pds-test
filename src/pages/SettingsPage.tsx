import { getSettings, saveSettings } from '../api/client';
import { SettingsForm } from '../components/settings/SettingsForm';
import { ErrorState } from '../components/ui/ErrorState';
import { LoadingState } from '../components/ui/LoadingState';
import { PageHeader } from '../components/ui/PageHeader';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function SettingsPage() {
  useDocumentTitle('Settings');
  const settings = useAsync(getSettings);

  return (
    <>
      <PageHeader title="Settings" description="Settings are stored in your browser (localStorage)." />
      {settings.status === 'loading' && <LoadingState label="Loading settings…" />}
      {settings.status === 'error' && <ErrorState message={settings.error.message} onRetry={settings.retry} />}
      {settings.status === 'success' && <SettingsForm defaultValues={settings.data} onSubmit={saveSettings} />}
    </>
  );
}
