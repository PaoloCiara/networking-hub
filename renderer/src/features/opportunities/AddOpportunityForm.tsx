import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { legacy } from '@/store';

/**
 * Inline form for adding a posting by hand. Replaces the old window.prompt()
 * flow, which Electron does not support (prompt() never opens a dialog there).
 */
export function AddOpportunityForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await window.api.opps.save({
        id: `manual-${Date.now()}`,
        source: 'Manual',
        title: title.trim(),
        company: company.trim(),
        url: /^https?:\/\//i.test(url.trim()) ? url.trim() : '',
        status: 'saved',
        kind: 'job',
      });
      await legacy().refreshAll();
      onDone();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className="mb-4 grid grid-cols-1 gap-2.5 rounded-card border border-line bg-surface-low p-4 md:grid-cols-[2fr_1.3fr_2fr_auto]"
    >
      <Input autoFocus required placeholder="Role title" value={title} onChange={e => setTitle(e.target.value)} />
      <Input placeholder="Company" value={company} onChange={e => setCompany(e.target.value)} />
      <Input type="url" placeholder="Link (https://…)" value={url} onChange={e => setUrl(e.target.value)} />
      <div className="flex gap-2">
        <Button type="submit" variant="primary" loading={saving}>Add</Button>
        <Button type="button" onClick={onDone}>Cancel</Button>
      </div>
    </form>
  );
}
