import React, { createContext, useContext, useState, useEffect } from 'react';
import { SiteContent, DEFAULT_SITE_CONTENT } from '../data/defaultSiteContent';
import { subscribeToSiteContent, saveSiteContentDoc } from '../firebase/services';

interface SiteContentContextType {
  content: SiteContent;
  updateField: (field: keyof SiteContent, value: string) => void;
  updateFields: (fields: Partial<SiteContent>) => void;
  saveChanges: () => Promise<void>;
  resetToDefaults: () => Promise<void>;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  lastSavedAt: string | null;
}

const SiteContentContext = createContext<SiteContentContextType | undefined>(undefined);

export const SiteContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [savedBaseline, setSavedBaseline] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Subscribe to live Firestore site content
  useEffect(() => {
    const unsub = subscribeToSiteContent((serverContent) => {
      const mergedContent: SiteContent = {
        ...DEFAULT_SITE_CONTENT,
        ...serverContent,
      };
      setContent(mergedContent);
      setSavedBaseline(mergedContent);
    });

    return () => unsub();
  }, []);

  const updateField = (field: keyof SiteContent, value: string) => {
    setContent((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateFields = (fields: Partial<SiteContent>) => {
    setContent((prev) => ({
      ...prev,
      ...fields,
    }));
  };

  const hasUnsavedChanges = JSON.stringify(content) !== JSON.stringify(savedBaseline);

  const saveChanges = async () => {
    setIsSaving(true);
    try {
      await saveSiteContentDoc(content);
      setSavedBaseline(content);
      setLastSavedAt(new Date().toLocaleTimeString('vi-VN'));
    } catch (err) {
      console.error('Failed to save site content to Firestore:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  const resetToDefaults = async () => {
    setContent(DEFAULT_SITE_CONTENT);
    setIsSaving(true);
    try {
      await saveSiteContentDoc(DEFAULT_SITE_CONTENT);
      setSavedBaseline(DEFAULT_SITE_CONTENT);
      setLastSavedAt(new Date().toLocaleTimeString('vi-VN'));
    } catch (err) {
      console.error('Failed to reset site content:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SiteContentContext.Provider
      value={{
        content,
        updateField,
        updateFields,
        saveChanges,
        resetToDefaults,
        isSaving,
        hasUnsavedChanges,
        lastSavedAt,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => {
  const context = useContext(SiteContentContext);
  if (!context) {
    throw new Error('useSiteContent must be used within a SiteContentProvider');
  }
  return context;
};
