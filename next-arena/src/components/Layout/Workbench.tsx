"use client";

import React from 'react';
import CodeEditor from '../Editor/CodeEditor';
import { useEditor } from '@/context/EditorContext';
import { Terminal, Play, Trash2, Maximize2, Minimize2, Upload, Moon, Sun, Leaf, Palette, Gamepad2 } from 'lucide-react';
import { runCode } from '@/utils/codeRunner';

const Workbench = () => {
    const { 
        code, // Get code from context
        input, setInput, // Get input state
        output, appendOutput, clearOutput, 
        theme, setTheme, 
        mode, setMode,
        runtime, setRuntime
    } = useEditor();

    const handleRun = async () => {
        appendOutput('info', 'Running');
        
        try {
            // Add a small delay to allow UI to update
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const result = await runCode(code, input);
            
            // Process logs
            result.logs.forEach(log => {
                appendOutput(log.type, log.message);
            });
            
            appendOutput('info', 'Done');
        } catch (error) {
            appendOutput('stderr', `System Error: ${error}`);
        }
    };

    const [isThemeOpen, setIsThemeOpen] = React.useState(false);

    return (
        <div className="flex min-h-dvh w-full flex-col text-[var(--color-foreground)] md:h-dvh md:overflow-hidden">
            {/* Header */}
            {mode === 'standard' && (
                <header className="relative z-50 flex h-16 shrink-0 items-center justify-between border-b-2 border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 md:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--accent-primary)] text-[var(--on-accent)]">
                            <Terminal size={18} />
                        </div>
                        <h1 className="hidden font-mono text-lg font-bold tracking-tight sm:block">
                            {runtime === 'node' ? 'Node.js' : 'JS'} Arena
                        </h1>
                        
                        {/* Runtime Toggle */}
                        <div role="group" aria-label="Runtime" className="flex rounded-md border-2 border-[var(--border-color)] p-0.5 font-mono text-sm sm:ml-3">
                            {(['node', 'browser'] as const).map((id) => (
                                <button
                                    key={id}
                                    onClick={() => setRuntime(id)}
                                    aria-pressed={runtime === id}
                                    className="min-h-10 rounded px-3 text-[var(--text-secondary)] aria-pressed:bg-[var(--text-primary)] aria-pressed:text-[var(--bg-secondary)]"
                                >
                                    {id === 'node' ? 'Node' : 'Browser'}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 md:gap-4">
                       <button 
                            onClick={() => handleRun()}
                            className="arcade-press flex h-11 items-center gap-2 rounded-md border-2 border-[var(--border-color)] bg-[var(--accent-primary)] px-4 font-mono text-sm font-bold text-[var(--on-accent)] md:px-6"
                        >
                            <Play size={14} fill="currentColor" /> Run
                        </button>

                       

                       {/* Theme Dropdown */}
                       <div className="relative">
                            <button 
                                onClick={() => setIsThemeOpen(!isThemeOpen)}
                                aria-label="Change theme"
                                aria-expanded={isThemeOpen}
                                className="flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-primary)] hover:bg-[var(--hover)]"
                                title="Change Theme"
                            >
                                <Palette size={18} />
                            </button>

                            {isThemeOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsThemeOpen(false)} />
                                    <div className="absolute right-0 top-full z-[100] mt-2 w-48 overflow-hidden rounded-md border-2 border-[var(--border-color)] bg-[var(--bg-secondary)] shadow-[var(--panel-shadow)]">
                                        <div className="p-1">
                                            {[
                                                { id: 'arcade', label: 'Arcade', icon: Gamepad2 },
                                                { id: 'professional', label: 'Professional', icon: Moon },
                                                { id: 'light', label: 'Light', icon: Sun },
                                                { id: 'nature', label: 'Nature', icon: Leaf },
                                                { id: 'cyberpunk', label: 'Cyberpunk', icon: Maximize2 },
                                                { id: 'synthwave', label: 'Synthwave', icon: Terminal },
                                            ].map((t) => (
                                                <button
                                                    key={t.id}
                                                    onClick={() => { setTheme(t.id as any); setIsThemeOpen(false); }}
                                                    className={`flex min-h-11 w-full items-center gap-3 rounded px-3 text-sm ${theme === t.id ? 'bg-[var(--accent-primary)] font-bold text-[var(--on-accent)]' : 'text-[var(--text-primary)] hover:bg-[var(--hover)]'}`}
                                                >
                                                    <t.icon size={16} />
                                                    {t.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                       </div>

                       
                       
                       <button 
                            onClick={() => setMode('zen')}
                            className="hidden h-11 w-11 items-center justify-center rounded-md hover:bg-[var(--hover)] sm:flex" aria-label="Show only the editor"
                            title="Zen Mode"
                        >
                            <Minimize2 size={18} />
                       </button>
                    </div>
                </header>
            )}

            {/* Main Workspace */}
            <main className="flex flex-1 flex-col gap-4 p-3 md:min-h-0 md:flex-row md:p-5">
                {/* Editor Area */}
                <div className="panel relative flex h-[52dvh] min-w-0 flex-col md:h-auto md:flex-1">
                    {mode === 'zen' && (
                        <button 
                            onClick={() => setMode('standard')}
                            className="absolute right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-md border-2 border-[var(--border-color)] bg-[var(--bg-secondary)]"
                            aria-label="Show the console again"
                        >
                            <Maximize2 size={16} />
                        </button>
                    )}
                    <CodeEditor />
                </div>
                
                {/* Output/IO Area - Hidden in Zen Mode if desired, or simpler */}
                {mode === 'standard' && (
                    <div className="flex w-full flex-col gap-4 md:w-[36%] md:min-w-[300px]">
                       
                        {/* Console */}
                        <div className="panel flex min-h-[220px] flex-1 flex-col">
                            <div className="flex items-center justify-between border-b-2 border-[var(--border-color)] bg-[var(--bar)] pl-4">
                                <span className="font-mono text-sm font-bold">Console</span>
                                <button onClick={clearOutput} aria-label="Clear the console" className="flex h-11 w-11 items-center justify-center hover:text-[var(--accent-primary)]">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <div role="log" tabIndex={0} aria-label="Console output" className="flex-1 overflow-y-auto p-4 font-mono text-sm">
                                {output.length === 0 && (
                                    <p className="text-[var(--text-secondary)]">Press Run to see the output here.</p>
                                )}
                                {output.map((log, i) => (
                                    <div key={i} className="mb-2 flex items-start border-l-2 border-transparent pl-2"
                                         style={{ 
                                             borderColor: log.type === 'stderr' ? 'var(--bad)' : log.type === 'success' ? 'var(--good)' : 'transparent',
                                             color: log.type === 'stderr' ? 'var(--bad)' : log.type === 'success' ? 'var(--good)' : 'inherit'
                                         }}>
                                        <span className="mr-2 shrink-0 text-[var(--text-secondary)]">[{log.timestamp}]</span>
                                        <span className="whitespace-pre-wrap break-all font-mono">{log.message}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                         {/* Input / Upload */}
                         <div className="panel flex h-1/3 min-h-[170px] flex-col">
                            <div className="flex items-center justify-between border-b-2 border-[var(--border-color)] bg-[var(--bar)] pl-4">
                                <label htmlFor="stdin" className="font-mono text-sm font-bold">Input data</label>
                                <label className="flex h-11 w-11 cursor-pointer items-center justify-center focus-within:outline-2 hover:text-[var(--accent-primary)]" title="Load input from a file">
                                    <Upload size={14} />
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        accept=".txt,.in,.dat"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (!file) return;
                                            
                                            // Reset input so same file can be selected again
                                            e.target.value = '';

                                            appendOutput('info', `Reading file: ${file.name}...`);
                                            
                                            const reader = new FileReader();
                                            reader.onload = (event) => {
                                                if (typeof event.target?.result === 'string') {
                                                    setInput(event.target.result);
                                                    appendOutput('success', `File loaded successfully (${event.target.result.length} bytes)`);
                                                }
                                            };
                                            reader.onerror = () => {
                                                appendOutput('stderr', 'Error reading file');
                                            };
                                            reader.readAsText(file);
                                        }}
                                    />
                                </label>
                            </div>
                            <textarea 
                                id="stdin"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="w-full flex-1 resize-none bg-transparent p-4 font-mono text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] md:text-sm"
                                placeholder="Text your program reads as input"
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Workbench;
