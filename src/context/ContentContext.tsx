'use client';

import { createContext, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { contentSections, type AppContent, type ContentVersions } from '@/lib/content-schema';
import { defaultContent } from '@/lib/default-content';
import { useToast } from '@/hooks/use-toast';

export interface ContentContextType {
  content: AppContent;
  isLoading: boolean;
  error: string | null;
  saveContent: (newContent: AppContent) => Promise<void>;
  setContent: Dispatch<SetStateAction<AppContent>>;
}

export const ContentContext = createContext<ContentContextType | null>(null);

export function ContentProvider({
  children,
  initialContent = defaultContent,
  initialVersions = {},
  canSave = false,
}: {
  children: ReactNode;
  initialContent?: AppContent;
  initialVersions?: ContentVersions;
  canSave?: boolean;
}) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string | null>(null);
  const [savedSections] = useState(() => new Map(
    contentSections.map(section => [section, JSON.stringify(initialContent[section])]),
  ));
  const versions = useRef(initialVersions);
  const saving = useRef(false);
  const { toast } = useToast();

  async function saveContent(newContent: AppContent) {
    if (saving.current) return;
    const updates = contentSections.map(section => ({
      section,
      version: versions.current[section] ?? 0,
      value: newContent[section],
      serialized: JSON.stringify(newContent[section]),
    })).filter(update => update.serialized !== savedSections.get(update.section));

    if (updates.length === 0) {
      toast({ title: 'No changes to save' });
      return;
    }

    saving.current = true;
    setError(null);
    try {
      if (!canSave) throw new Error('Connect the content database before publishing changes.');
      const response = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates.map(({ section, version, value }) => ({ section, version, value }))),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'The site could not save the changes.');

      versions.current = { ...versions.current, ...result.versions };
      for (const update of updates) savedSections.set(update.section, update.serialized);
      toast({ title: 'Changes published' });
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : 'Try again.';
      setError(message);
      toast({ title: 'Changes could not be published', description: message, variant: 'destructive' });
    } finally {
      saving.current = false;
    }
  }

  return (
    <ContentContext.Provider value={{ content, setContent, isLoading: false, error, saveContent }}>
      {children}
    </ContentContext.Provider>
  );
}
