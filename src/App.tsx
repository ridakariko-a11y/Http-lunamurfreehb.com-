/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import type { LanguageCode, LetterRecord } from './types/letter';
import { DEMO_GALAXY_LETTER, DEMO_LETTERS, findTemplateById } from './data/templates';
import { COPY } from './utils/i18n';
import {
  decodeLetterPayload,
  loadLettersFromStorage,
  parseHashRoute,
  saveLettersToStorage,
} from './utils/letterStore';
import { Navbar } from './components/Navbar';
import { LandingView } from './components/LandingView';
import { LetterStudioView } from './components/LetterStudioView';
import { LetterViewer } from './components/LetterViewer';
import { MyLettersView } from './components/MyLettersView';
import { PythonCodeView } from './components/PythonCodeView';

type AppView = 'home' | 'create' | 'letters' | 'viewer' | 'python';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [letters, setLetters] = useState<LetterRecord[]>(() => loadLettersFromStorage(DEMO_LETTERS));
  const [view, setView] = useState<AppView>('home');
  const [activeLetter, setActiveLetter] = useState<LetterRecord | null>(null);
  const [templateLetter, setTemplateLetter] = useState<LetterRecord | null>(null);
  const [editingLetter, setEditingLetter] = useState<LetterRecord | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = COPY[lang].dir;
  }, [lang]);

  useEffect(() => {
    saveLettersToStorage(letters);
  }, [letters]);

  const applyRoute = useCallback(
    (hash: string) => {
      const parsed = parseHashRoute(hash);
      if (parsed.view === 'viewer') {
        const stored =
          letters.find((l) => l.id === parsed.letterId) ??
          (parsed.letterId === DEMO_GALAXY_LETTER.id ? DEMO_GALAXY_LETTER : undefined) ??
          DEMO_LETTERS.find((l) => l.id === parsed.letterId);

        if (stored) {
          setActiveLetter(stored);
          setView('viewer');
          return;
        }
        if (parsed.encodedData) {
          const decoded = decodeLetterPayload(parsed.encodedData);
          if (decoded) {
            setActiveLetter(decoded);
            setView('viewer');
            return;
          }
        }
        setView('home');
        return;
      }

      if (parsed.view === 'create') {
        setEditingLetter(null);
        setTemplateLetter(parsed.templateId ? findTemplateById(parsed.templateId) : null);
        setView('create');
        return;
      }

      if (parsed.view === 'letters') {
        setView('letters');
        return;
      }

      if (parsed.view === 'python') {
        setView('python');
        return;
      }

      setView('home');
    },
    [letters]
  );

  useEffect(() => {
    applyRoute(window.location.hash);
    const onHash = () => applyRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [applyRoute]);

  const handleHome = () => {
    window.location.hash = '#/';
    setView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreate = (templateId?: string) => {
    setEditingLetter(null);
    setTemplateLetter(templateId ? findTemplateById(templateId) : null);
    window.location.hash = templateId ? `#/create?template=${templateId}` : '#/create';
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTryLetter = (letter: LetterRecord) => {
    setActiveLetter(letter);
    window.location.hash = `#/l/${letter.id}`;
    setView('viewer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLetters = () => {
    window.location.hash = '#/letters';
    setView('letters');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPython = () => {
    window.location.hash = '#/python';
    setView('python');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveLetter = (record: LetterRecord, isUpdate: boolean) => {
    setLetters((prev) =>
      isUpdate ? prev.map((item) => (item.id === record.id ? record : item)) : [record, ...prev]
    );
    setActiveLetter(record);
  };

  const handleMarkOpened = useCallback((letterId: string) => {
    const now = new Date().toISOString();
    setLetters((prev) =>
      prev.map((item) =>
        item.id === letterId
          ? { ...item, openCount: item.openCount + 1, openedAt: item.openedAt ?? now }
          : item
      )
    );
  }, []);

  const handleSendReply = useCallback((letterId: string, replyMessage: string) => {
    const reply = { message: replyMessage, sentAt: new Date().toISOString() };
    setLetters((prev) =>
      prev.map((item) => (item.id === letterId ? { ...item, reply } : item))
    );
    setActiveLetter((prev) => (prev && prev.id === letterId ? { ...prev, reply } : prev));
  }, []);

  const handleEditLetter = (letter: LetterRecord) => {
    setEditingLetter(letter);
    setTemplateLetter(null);
    window.location.hash = '#/create';
    setView('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteLetter = (id: string) => {
    setLetters((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {(view === 'home' || view === 'letters' || view === 'python') && (
        <Navbar
          lang={lang}
          onChangeLang={setLang}
          onHome={handleHome}
          onOpenLetters={handleOpenLetters}
        />
      )}

      <div className="flex-1">
        {view === 'home' && (
          <LandingView
            lang={lang}
            onCreate={handleCreate}
            onTryDemo={handleTryLetter}
            onOpenLetters={handleOpenLetters}
            onOpenPython={handleOpenPython}
          />
        )}

        {view === 'create' && (
          <LetterStudioView
            key={editingLetter?.id ?? templateLetter?.id ?? 'new'}
            lang={lang}
            initialTemplate={templateLetter}
            editingLetter={editingLetter}
            onSave={handleSaveLetter}
            onPreviewNow={handleTryLetter}
            onBack={handleHome}
          />
        )}

        {view === 'letters' && (
          <MyLettersView
            lang={lang}
            letters={letters}
            onCreate={() => handleCreate()}
            onOpenLetter={handleTryLetter}
            onEditLetter={handleEditLetter}
            onDeleteLetter={handleDeleteLetter}
          />
        )}

        {view === 'viewer' && activeLetter && (
          <LetterViewer
            key={activeLetter.id}
            lang={lang}
            letter={activeLetter}
            onMarkOpened={handleMarkOpened}
            onSendReply={handleSendReply}
            onEditCopy={(source) => {
              setEditingLetter(null);
              setTemplateLetter(source);
              window.location.hash = '#/create';
              setView('create');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBack={handleHome}
          />
        )}

        {view === 'python' && <PythonCodeView onBack={handleHome} />}
      </div>
    </div>
  );
}
