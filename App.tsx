import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Configuration from './components/Configuration';
import CodeViewer from './components/CodeViewer';
import ArchitectureViz from './components/ArchitectureViz';
import DataGuide from './components/DataGuide';
import { TrainingConfig, DEFAULT_CONFIG, View } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [config, setConfig] = useState<TrainingConfig>(DEFAULT_CONFIG);

  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return (
          <Configuration 
            config={config} 
            setConfig={setConfig} 
            onGenerate={() => setCurrentView(View.CODE)} 
          />
        );
      case View.DATA_GUIDE:
        return <DataGuide />;
      case View.CODE:
        return <CodeViewer config={config} />;
      case View.ARCHITECTURE:
        return <ArchitectureViz config={config} />;
      default:
        return <div>Select a view</div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden">
      <Sidebar currentView={currentView} setView={setCurrentView} />
      
      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen custom-scrollbar">
        <div className="max-w-6xl mx-auto h-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;