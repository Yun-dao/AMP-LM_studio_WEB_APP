import React, { useEffect, useState } from 'react';
import { TrainingConfig } from '../types';
import { generatePythonCode } from '../utils/pythonTemplate';
import { Copy, Check, Terminal, Download } from 'lucide-react';

interface CodeViewerProps {
  config: TrainingConfig;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ config }) => {
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCode(generatePythonCode(config));
  }, [config]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    try {
      const element = document.createElement("a");
      const file = new Blob([code], {type: 'text/x-python'});
      element.href = URL.createObjectURL(file);
      element.download = "train_amp_model.py";
      document.body.appendChild(element); 
      element.click();
      document.body.removeChild(element);
    } catch (e) {
      console.error("Download failed:", e);
    }
  };

  const highlightCode = (sourceCode: string) => {
    return sourceCode.split('\n').map((line, i) => {
      // Simple and safe syntax highlighting
      const highlightedLine = line
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\b(import|from|class|def|return|if|else|for|in|while)\b/g, '<span style="color: #c678dd">$1</span>')
        .replace(/('.*?')/g, '<span style="color: #98c379">$1</span>')
        .replace(/(".*?")/g, '<span style="color: #98c379">$1</span>')
        .replace(/(#.*)/g, '<span style="color: #5c6370; font-style: italic">$1</span>')
        .replace(/\b(self|True|False|None)\b/g, '<span style="color: #e5c07b">$1</span>')
        .replace(/\b(print|len|range|super|float|int|str)\b/g, '<span style="color: #61afef">$1</span>');

      return (
        <div key={i} className="table-row">
          <span className="table-cell text-slate-600 select-none pr-4 text-right w-10">{i + 1}</span>
          <span className="table-cell whitespace-pre-wrap">
            <span dangerouslySetInnerHTML={{ __html: highlightedLine || ' ' }} />
          </span>
        </div>
      );
    });
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Generated Python Script</h2>
          <p className="text-slate-400">Ready for Google Colab or Local GPU</p>
        </div>
        <div className="flex gap-2">
            <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 transition-colors text-sm font-medium"
          >
            <Download size={16} />
            Download .py
          </button>
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all text-sm font-medium ${
              copied 
                ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                : 'bg-indigo-600 hover:bg-indigo-500 border-indigo-500 text-white'
            }`}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-[#1e1e1e] rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
        <div className="absolute top-0 left-0 right-0 bg-[#252526] px-4 py-2 flex items-center gap-2 border-b border-[#333]">
          <Terminal size={14} className="text-slate-500" />
          <span className="text-xs text-slate-400 font-mono">train_amp_model.py</span>
        </div>
        <pre className="custom-scrollbar p-6 pt-12 h-full overflow-auto text-sm font-mono leading-relaxed">
          <code className="text-slate-300">
            {highlightCode(code)}
          </code>
        </pre>
      </div>
    </div>
  );
};

export default CodeViewer;