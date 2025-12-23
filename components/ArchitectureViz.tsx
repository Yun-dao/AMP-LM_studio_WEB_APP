import React from 'react';
import { ArrowDown, ArrowRight, Brain, Layers, Filter, Binary } from 'lucide-react';
import { TrainingConfig } from '../types';

interface ArchitectureVizProps {
  config: TrainingConfig;
}

const ArchitectureViz: React.FC<ArchitectureVizProps> = ({ config }) => {
  return (
    <div className="h-full flex flex-col animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-100">Architecture Visualization</h2>
        <p className="text-slate-400">Pipeline from Sequence to Prediction</p>
      </div>

      <div className="flex-1 overflow-auto p-4 flex justify-center">
        <div className="max-w-2xl w-full flex flex-col items-center space-y-4">
          
          {/* Input Layer */}
          <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 relative group hover:border-blue-500 transition-colors">
            <div className="absolute -left-12 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono hidden lg:block">Input</div>
            <div className="flex items-center justify-center gap-3">
              <span className="font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">M</span>
              <span className="font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">K</span>
              <span className="font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">T</span>
              <span className="text-slate-600">...</span>
              <span className="font-mono text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded">V</span>
            </div>
            <p className="text-center text-xs text-slate-400 mt-2">Raw Amino Acid Sequence</p>
          </div>

          <ArrowDown className="text-slate-600" />

          {/* Tokenizer */}
          <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
              <Binary size={20} />
            </div>
            <div>
              <h4 className="font-medium text-slate-200">Tokenizer</h4>
              <p className="text-xs text-slate-400">Maps AA to Integers. Adds [CLS] & [EOS].</p>
            </div>
          </div>

          <ArrowDown className="text-slate-600" />

          {/* Transformer Backbone */}
          <div className={`w-full border rounded-xl p-6 relative transition-all ${config.freezeBackbone ? 'bg-slate-800/50 border-slate-600 border-dashed opacity-80' : 'bg-slate-800 border-indigo-500 shadow-lg shadow-indigo-500/10'}`}>
            <div className="absolute -right-32 top-4 text-xs text-slate-400 w-28 hidden lg:block">
              {config.freezeBackbone ? '❄️ Frozen Weights' : '🔥 Fine-Tuning'}
            </div>
            
            <div className="flex items-center gap-4 mb-4">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <Brain size={24} />
              </div>
              <div>
                <h4 className="font-bold text-slate-100">{config.modelName.split('/')[1] || 'Transformer'}</h4>
                <p className="text-xs text-slate-400">Multi-Head Self-Attention Layers</p>
              </div>
            </div>

            {/* Internal Visual of Layers */}
            <div className="space-y-1">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500/40 w-full animate-pulse" style={{ animationDelay: `${i * 200}ms` }}></div>
                </div>
              ))}
            </div>
          </div>

          <ArrowDown className="text-slate-600" />

          {/* Pooling Layer */}
          <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
            <div className="p-2 bg-pink-500/20 rounded-lg text-pink-400">
              <Filter size={20} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center">
                <h4 className="font-medium text-slate-200">Pooling</h4>
                <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-pink-300">
                  {config.poolingStrategy === 'cls' ? '[CLS] Extraction' : 'Mean Pooling'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Converts seq_len x hidden_dim &rarr; 1 x hidden_dim</p>
            </div>
          </div>

          <ArrowDown className="text-slate-600" />

          {/* Classification Head */}
          <div className="w-full bg-slate-800 border border-slate-700 rounded-xl p-4 relative">
             <div className="absolute -left-12 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono hidden lg:block">Head</div>
            <div className="flex items-center gap-4">
              <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
                <Layers size={20} />
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-px bg-slate-600 mx-2"></div>
                  <div className="flex flex-col gap-1 w-full">
                    <div className="h-6 bg-slate-700 rounded flex items-center justify-center text-xs text-slate-300">Dropout ({config.dropout})</div>
                    <div className="h-6 bg-amber-500/20 border border-amber-500/30 rounded flex items-center justify-center text-xs text-amber-200 font-bold">Linear Layer (2 classes)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <ArrowDown className="text-slate-600" />

          {/* Output */}
          <div className="flex gap-4 w-full">
            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-3 text-center opacity-50">
              <div className="text-sm font-bold text-slate-400">Non-AMP (0)</div>
              <div className="text-xs text-slate-600">Low Probability</div>
            </div>
            <div className="flex-1 bg-emerald-900/20 border border-emerald-500/50 rounded-lg p-3 text-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <div className="text-sm font-bold text-emerald-400">AMP (1)</div>
              <div className="text-xs text-emerald-600">High Probability</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ArchitectureViz;