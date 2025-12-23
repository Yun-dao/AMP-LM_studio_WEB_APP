import React from 'react';
import { Database, ExternalLink, FileText, Download, AlertTriangle, ShieldCheck, Filter, Scissors } from 'lucide-react';

const PYTHON_CLEANER_SCRIPT = `def load_and_clean_data(file_path, min_len=10, max_len=100):
    sequences = []
    # Standard Amino Acids (20)
    allowed_aa = set('ACDEFGHIKLMNPQRSTVWY')
    
    with open(file_path, 'r') as f:
        seq = ''
        for line in f:
            if line.startswith('>'):
                if seq: process_seq(seq, sequences, allowed_aa, min_len, max_len)
                seq = ''
            else:
                seq += line.strip()
        if seq: process_seq(seq, sequences, allowed_aa, min_len, max_len)
    
    # Remove duplicates
    unique_seqs = list(set(sequences))
    print(f"Loaded {len(unique_seqs)} unique sequences from {file_path}")
    return unique_seqs

def process_seq(seq, container, allowed, min_l, max_l):
    seq = seq.upper()
    # 1. Length Check
    if not (min_l <= len(seq) <= max_l): return
    # 2. Purity Check (No B, Z, X, etc)
    if not set(seq).issubset(allowed): return
    container.append(seq)

# Usage:
# pos_seqs = load_and_clean_data('positive.fasta')
# neg_seqs = load_and_clean_data('negative.fasta')`;

const DataGuide: React.FC = () => {
  return (
    <div className="h-full flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8 pb-10">
      <div>
        <h2 className="text-2xl font-bold text-slate-100">Data Acquisition & Quality Control</h2>
        <p className="text-slate-400 mt-1">Protocols to ensure high-quality positive and negative datasets.</p>
      </div>

      {/* Step 1: Sources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Positive Samples */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4 text-emerald-400">
            <Database size={20} />
            <h3 className="font-semibold text-lg">1. Positive Samples (AMPs)</h3>
          </div>
          <p className="text-sm text-slate-400 mb-4">
            Download experimentally validated antimicrobial peptides. Focus on sequences with known activity.
          </p>
          <ul className="space-y-3">
            {[
              { name: 'APD3 (Recommended)', url: 'https://aps.unmc.edu/', desc: 'Manually curated, high confidence.' },
              { name: 'DBAASP', url: 'https://dbaasp.org/', desc: 'Rich activity data and structure info.' },
              { name: 'CAMP R3', url: 'http://www.camp.bicnirrh.res.in/', desc: 'Large collection, check for experimental validation.' },
            ].map((site) => (
              <li key={site.name} className="bg-slate-900 border border-slate-700 rounded-lg p-3 hover:border-emerald-500/50 transition-colors">
                <div className="flex justify-between items-start">
                  <span className="font-medium text-slate-200">{site.name}</span>
                  <a href={site.url} target="_blank" rel="noreferrer" className="text-emerald-500 hover:text-emerald-400">
                    <ExternalLink size={16} />
                  </a>
                </div>
                <p className="text-xs text-slate-500 mt-1">{site.desc}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Negative Samples */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4 text-pink-400">
            <Database size={20} />
            <h3 className="font-semibold text-lg">2. Negative Samples (Non-AMPs)</h3>
          </div>
          <p className="text-sm text-slate-400 mb-4">
            High-quality negatives are crucial. Do not just generate random strings. Use reviewed UniProt data.
          </p>
          
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-4">
            <h4 className="text-sm font-medium text-slate-200 mb-2">UniProt Search Strategy (High Quality)</h4>
            <div className="bg-black/30 rounded p-3 font-mono text-xs text-pink-300 break-all border border-pink-900/30">
              NOT keyword:antimicrobial AND length:[10 TO 100] AND reviewed:true AND subcellular_location:cytoplasm
            </div>
            <p className="text-xs text-slate-500 mt-2">
              <span className="text-slate-300">Tips:</span> Selecting 'reviewed:true' ensures Swiss-Prot manual annotation quality. Selecting cytoplasmic proteins reduces false positives (many AMPs are secreted).
            </p>
          </div>
        </div>
      </div>

      {/* Step 2: Quality Control Protocols */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
            <ShieldCheck size={120} className="text-emerald-500" />
        </div>
        <div className="flex items-center gap-2 mb-6 text-amber-400">
            <ShieldCheck size={24} />
            <h3 className="font-semibold text-xl">3. Quality Control Protocols (Crucial)</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-slate-200 font-medium mb-2">
                    <Scissors size={18} className="text-blue-400" />
                    <span>CD-HIT Clustering</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                    <strong>Problem:</strong> If Train and Test sets have &gt;90% sequence identity, the model memorizes instead of learning.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    <strong>Action:</strong> Use CD-HIT to remove sequences with &gt;40% identity (strict) or &gt;90% (lenient) within your datasets.
                </p>
                <a href="https://sites.google.com/view/cd-hit" target="_blank" className="text-xs text-blue-400 hover:underline mt-2 inline-block">Visit CD-HIT Web Server &rarr;</a>
            </div>

            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-slate-200 font-medium mb-2">
                    <Filter size={18} className="text-purple-400" />
                    <span>Ambiguous AA Removal</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                    <strong>Problem:</strong> Standard models (ESM) are trained on 20 standard amino acids. Characters like <code>B, Z, J, X, U, O</code> introduce noise.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    <strong>Action:</strong> Discard any sequence containing these non-standard characters.
                </p>
            </div>

             <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                <div className="flex items-center gap-2 text-slate-200 font-medium mb-2">
                    <AlertTriangle size={18} className="text-amber-400" />
                    <span>Length Constraints</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                    <strong>Problem:</strong> Short peptides (&lt;10aa) lack context. Long proteins (&gt;100aa) behave differently than AMPs.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    <strong>Action:</strong> Filter sequences to strictly be within [10, 100] amino acids.
                </p>
            </div>
        </div>
      </div>

      {/* Step 3: Python Snippet */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-blue-400">
                <Download size={20} />
                <h3 className="font-semibold text-lg">Python Helper: Load & Clean Data</h3>
            </div>
            <button 
                onClick={() => navigator.clipboard.writeText(PYTHON_CLEANER_SCRIPT)}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded transition-colors text-slate-200"
            >
                Copy Cleaner Script
            </button>
        </div>
        <p className="text-sm text-slate-400 mb-4">
          This script automatically handles Step 2 (Quality Control). It filters out non-standard amino acids (B, J, X, Z) and enforces length constraints.
        </p>
        <pre className="bg-[#1e1e1e] border border-slate-700 rounded-lg p-4 text-xs font-mono text-slate-300 overflow-x-auto">
{`def load_and_clean_data(file_path, min_len=10, max_len=100):
    sequences = []
    # Standard Amino Acids (20) - Excludes B, Z, J, X, U, O
    allowed_aa = set('ACDEFGHIKLMNPQRSTVWY')
    
    def process_seq(s):
        s = s.upper()
        # QC 1: Length Filter
        if not (min_len <= len(s) <= max_len): return
        # QC 2: Remove Non-Standard AA
        if not set(s).issubset(allowed_aa): return
        sequences.append(s)

    with open(file_path, 'r') as f:
        seq = ''
        for line in f:
            if line.startswith('>'):
                if seq: process_seq(seq)
                seq = ''
            else:
                seq += line.strip()
        if seq: process_seq(seq)
    
    # QC 3: Deduplication (Exact Match)
    unique_seqs = list(set(sequences))
    print(f"Loaded {len(unique_seqs)} clean sequences from {file_path}")
    return unique_seqs

# Usage in main():
# pos_seqs = load_and_clean_data('positive.fasta')
# neg_seqs = load_and_clean_data('negative.fasta')`}
        </pre>
      </div>

    </div>
  );
};

export default DataGuide;