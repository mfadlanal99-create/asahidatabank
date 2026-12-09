import React, { createContext, useContext, useState } from 'react';

interface FileLibraryContextValue {
  libraryFiles: File[];
  addFiles: (incoming: FileList | File[]) => void;
  removeFile: (index: number) => void;
  clearFiles: () => void;
}

const FileLibraryContext = createContext<FileLibraryContextValue | null>(null);

export const FileLibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [libraryFiles, setLibraryFiles] = useState<File[]>([]);

  const addFiles = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    if (arr.length === 0) return;
    setLibraryFiles((prev) => {
      const seen = new Set(prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`));
      const next = [...prev];
      for (const f of arr) {
        const key = `${f.name}:${f.size}:${f.lastModified}`;
        if (!seen.has(key)) {
          seen.add(key);
          next.push(f);
        }
      }
      return next;
    });
  };

  const removeFile = (index: number) => {
    setLibraryFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearFiles = () => setLibraryFiles([]);

  return (
    <FileLibraryContext.Provider value={{ libraryFiles, addFiles, removeFile, clearFiles }}>
      {children}
    </FileLibraryContext.Provider>
  );
};

export function useFileLibrary(): FileLibraryContextValue {
  const ctx = useContext(FileLibraryContext);
  if (!ctx) {
    throw new Error('useFileLibrary must be used within FileLibraryProvider');
  }
  return ctx;
}
