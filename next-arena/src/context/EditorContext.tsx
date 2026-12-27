"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'arcade' | 'professional' | 'cyberpunk' | 'nature' | 'midnight' | 'synthwave' | 'light';
export type DisplayMode = 'standard' | 'zen';

interface LogEntry {
  type: 'stdout' | 'stderr' | 'info' | 'success' | 'warning';
  message: string;
  timestamp: string;
}

interface EditorContextProps {
  code: string;
  setCode: (code: string) => void;
  input: string;
  setInput: (input: string) => void;
  output: LogEntry[];
  appendOutput: (type: LogEntry['type'], message: string) => void;
  clearOutput: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  mode: DisplayMode;
  setMode: (mode: DisplayMode) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  autoRun: boolean;
  setAutoRun: (autoRun: boolean) => void;
  runtime: 'node' | 'browser';
  setRuntime: (runtime: 'node' | 'browser') => void;
}

const EditorContext = createContext<EditorContextProps | undefined>(undefined);

const DEFAULT_CODE_NODE = `// Adds the numbers from the Input data box
const fs = require('fs');
const numbers = fs.readFileSync(0, 'utf8').split(' ').map(Number);
const total = numbers.reduce((sum, n) => sum + n, 0);
console.log('Total:', total);`;

const DEFAULT_CODE_BROWSER = `// Reads this page
const heading = document.querySelector('h1');
console.log('Heading:', heading ? heading.innerText : 'not found');`;

export const EditorProvider = ({ children }: { children: ReactNode }) => {
  const [code, setCode] = useState(DEFAULT_CODE_NODE);
  const [runtime, applyRuntime] = useState<'node' | 'browser'>('node');
  const setRuntime = (next: 'node' | 'browser') => {
    applyRuntime(next);
    // Swap the example, but never code the visitor wrote
    if (code === DEFAULT_CODE_NODE || code === DEFAULT_CODE_BROWSER) {
      setCode(next === 'node' ? DEFAULT_CODE_NODE : DEFAULT_CODE_BROWSER);
    }
  };
  const [input, setInput] = useState('4 8 15');
  const [output, setOutput] = useState<LogEntry[]>([]);
  const [theme, applyTheme] = useState<Theme>('arcade');
  const setTheme = (next: Theme) => {
    applyTheme(next);
    localStorage.setItem('arena_theme_v2', next);
  };
  const [mode, setMode] = useState<DisplayMode>('standard');
  const [fontSize, setFontSize] = useState(14);
  const [autoRun, setAutoRun] = useState(false);

  // Hydrate from localStorage
  useEffect(() => {
    // The first version saved a theme for every visitor, chosen or not, so it uses a new key.
    const savedTheme = localStorage.getItem('arena_theme_v2') as Theme;
    if (savedTheme) applyTheme(savedTheme);
    
    const savedCode = localStorage.getItem('arena_code');
    if (savedCode) setCode(savedCode);
  }, []);

  // Persist
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  
  useEffect(() => {
    localStorage.setItem('arena_code', code);
  }, [code]);

  const appendOutput = (type: LogEntry['type'], message: string) => {
    const entry: LogEntry = {
      type,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setOutput(prev => [...prev.slice(-999), entry]); // Keep last 1000 logs
  };

  const clearOutput = () => setOutput([]);

  return (
    <EditorContext.Provider value={{
      code, setCode,
      input, setInput,
      output, appendOutput, clearOutput,
      theme, setTheme,
      mode, setMode,
      fontSize, setFontSize,
      autoRun, setAutoRun,
      runtime, setRuntime
    }}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = () => {
  const context = useContext(EditorContext);
  if (!context) throw new Error("useEditor must be used within EditorProvider");
  return context;
};
