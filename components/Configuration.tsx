import React from 'react';
import { TrainingConfig } from '../types';
import { Info, Save, Cpu, Database, Activity } from 'lucide-react';

interface ConfigurationProps {
  config: TrainingConfig;
  setConfig: React.Dispatch<React.SetStateAction<TrainingConfig>>;
  onGenerate: () => void;
}

const Configuration: React.FC<ConfigurationProps> = ({ config, setConfig, onGenerate }) => {
  
  const handleChange = (key: keyof TrainingConfig, value: any) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Experiment Configuration</h2>
          <p className="text-slate-400 mt-1">Setup your Protein Language Model environment</p>
        </div>
        <button 
          onClick={onGenerate}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Save size={18} />
          Generate & View Code
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Model Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6 text-indigo-400">
            <Cpu size={24} />
            <h3 className="font-semibold text-lg">Model Architecture</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Pre-trained Backbone</label>
              <select 
                value={config.modelName}
                onChange={(e) => handleChange('modelName', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="facebook/esm2_t12_35M_UR50D">ESM-2 (35M Parameters) - Fast</option>
                <option value="facebook/esm2_t33_650M_UR50D">ESM-2 (650M Parameters) - Powerful</option>
                <option value="Rostlab/prot_bert">ProtBert - Alternative</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Pooling Strategy</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleChange('poolingStrategy', 'cls')}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${config.poolingStrategy === 'cls' ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                >
                  [CLS] Token
                </button>
                <button
                  onClick={() => handleChange('poolingStrategy', 'mean')}
                  className={`p-3 rounded-lg border text-sm font-medium transition-all ${config.poolingStrategy === 'mean' ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}
                >
                  Mean Pooling
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-900 rounded-lg border border-slate-700">
              <span className="text-sm text-slate-300">Freeze Backbone (Linear Probe)</span>
              <button 
                onClick={() => handleChange('freezeBackbone', !config.freezeBackbone)}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${config.freezeBackbone ? 'bg-indigo-500' : 'bg-slate-700'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${config.freezeBackbone ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Hyperparameters Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-6 text-emerald-400">
            <Activity size={24} />
            <h3 className="font-semibold text-lg">Hyperparameters</h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Learning Rate</label>
              <input 
                type="number" 
                value={config.learningRate}
                step="0.00001"
                onChange={(e) => handleChange('learningRate', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Batch Size</label>
              <input 
                type="number" 
                value={config.batchSize}
                onChange={(e) => handleChange('batchSize', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Epochs</label>
              <input 
                type="number" 
                value={config.numEpochs}
                onChange={(e) => handleChange('numEpochs', parseInt(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Dropout Rate</label>
              <input 
                type="number" 
                value={config.dropout}
                step="0.1"
                max="0.9"
                onChange={(e) => handleChange('dropout', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Data Strategy Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-6 text-pink-400">
            <Database size={24} />
            <h3 className="font-semibold text-lg">Data Strategy</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Positive Samples Path (AMPs)</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={config.positiveDataPath}
                  onChange={(e) => handleChange('positiveDataPath', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 pl-3 text-slate-200 focus:ring-2 focus:ring-pink-500 outline-none font-mono text-sm"
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">Source: APD3, CAMP, DBAASP</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Negative Samples Path (Non-AMPs)</label>
              <div className="relative">
                <input 
                  type="text" 
                  value={config.negativeDataPath}
                  onChange={(e) => handleChange('negativeDataPath', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 pl-3 text-slate-200 focus:ring-2 focus:ring-pink-500 outline-none font-mono text-sm"
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">Source: UniProt (Secreted/Transmembrane)</p>
            </div>
          </div>
          
          <div className="mt-4 p-4 bg-slate-900/50 rounded-lg border border-slate-800 flex items-start gap-3">
            <Info className="text-slate-400 shrink-0 mt-0.5" size={16} />
            <p className="text-sm text-slate-400">
              The generated script assumes a custom <code>Dataset</code> loader. Ensure your data files are in FASTA or CSV format before running the PyTorch script.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Configuration;