import { useState } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { MainDashboard } from './components/MainDashboard';
import { CompetitorAnalysis } from './components/CompetitorAnalysis';
import { ToastContainer, useToast } from './components/Toast';

type Tab = 'dashboard' | 'competitor';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { messages, showToast, removeToast } = useToast();

  return (
    <div className="min-h-screen bg-gray-900">
      <ToastContainer messages={messages} onClose={removeToast} />

      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">
                Sentiment Analysis Dashboard
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 mb-6 bg-gray-800 p-1 rounded-lg border border-gray-700 w-fit">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-6 py-2 rounded-md font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Main Dashboard
          </button>
          <button
            onClick={() => setActiveTab('competitor')}
            className={`flex items-center gap-2 px-6 py-2 rounded-md font-medium transition-all ${
              activeTab === 'competitor'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Competitor Analysis
          </button>
        </div>

        {activeTab === 'dashboard' ? (
          <MainDashboard onShowToast={showToast} />
        ) : (
          <CompetitorAnalysis onShowToast={showToast} />
        )}
      </div>

      <footer className="bg-gray-800 border-t border-gray-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-400 text-sm">
            Real-Time Sentiment Analysis Dashboard
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
