import { useState } from 'react';

function App() {
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const handleRunAgent = async (e) => {
    e.preventDefault();
    if (!role.trim()) return;

    setLoading(true);
    setError(null);
    setResults([]);

    try {
      const response = await fetch('http://localhost:8080/run-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch from backend');
      }

      const data = await response.json();

      const searchKeywords = role.toLowerCase().split(' ').filter(k => k.trim());
      
      const scoredData = data.map(job => {
        let score = 0;
        const jobTitle = (job.title || '').toLowerCase();
        
        // Keyword match scoring
        searchKeywords.forEach(kw => {
           if (jobTitle.includes(kw)) score += 10;
        });

        // Simple salary scoring heuristic
        const salaryStr = (job.salary || job.stipend || '').toLowerCase();
        const numMatch = salaryStr.match(/(\d+)(?:[.,]\d+)?/);
        if (numMatch) {
            let amount = parseFloat(numMatch[0]);
            if (salaryStr.includes('lpa') || salaryStr.includes('lakh')) amount *= 100000;
            else if (salaryStr.includes('k')) amount *= 1000;
            score += Math.min(amount / 10000, 20); // Cap salary score impact at 20 pts
        }
        
        return { ...job, score };
      });
      
      scoredData.sort((a, b) => b.score - a.score);
      setResults(scoredData);
    } catch (err) {
      setError(err.message || 'An error occurred while running the agent.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10 pt-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl mb-4">
            AI Job Hunter
          </h1>
          <p className="mx-auto text-base text-slate-500 sm:text-lg max-w-xl">
            Automate job search using AI agents
          </p>
        </div>

        <div className="glass rounded-2xl p-6 md:p-8 shadow-xl mb-10 max-w-2xl mx-auto">
          <form onSubmit={handleRunAgent} className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              className="flex-1 w-full rounded-xl border-gray-200 border px-5 py-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-lg shadow-sm"
              placeholder="e.g. Java Developer Remote"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !role.trim()}
              className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-lg font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-md disabled:bg-indigo-400 disabled:cursor-not-allowed min-w-[180px]"
            >
              {loading ? (
                <div className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Running...
                </div>
              ) : (
                'Run AI Agent'
              )}
            </button>
          </form>
          {error && (
            <div className="mt-4 p-4 text-red-700 bg-red-100 rounded-lg text-sm text-center">
              {error}
            </div>
          )}
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16 animate-pulse transition-opacity">
            <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6 shadow-sm"></div>
            <p className="text-xl font-semibold text-slate-700 tracking-tight">The AI agent is browsing jobs...</p>
            <p className="text-sm text-slate-500 mt-2">Extracting titles, companies, and salaries.</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((job, index) => (
              <div key={index} className="relative glass rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 flex flex-col h-full border-t-4 border-indigo-500">
                {index === 0 && job.score > 0 && (
                  <div className="absolute -top-3 -right-2 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg transform rotate-3 z-10">
                    ⭐ Top Match
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{job.title || 'Unknown Title'}</h3>
                  <div className="flex items-center mb-4">
                    <svg className="w-5 h-5 text-gray-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                    <span className="text-gray-700 font-medium">{job.company || 'Unknown Company'}</span>
                  </div>
                  <div className="flex items-center mb-6">
                    <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                    <span className="text-emerald-700 font-semibold bg-emerald-50 px-3 py-1 rounded-full text-sm">{job.salary || job.stipend || 'Not disclosed'}</span>
                  </div>
                </div>
                {job.link && (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 transition-colors"
                  >
                    Apply Now
                    <svg className="ml-2 -mr-1 w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
