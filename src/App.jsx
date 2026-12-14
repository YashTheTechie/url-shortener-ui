import { useState, useEffect } from 'react';
import { Link2, Copy, Check, ExternalLink, BarChart3, ArrowRight, Loader2 } from 'lucide-react';
import { shortenUrl, getAllUrls } from './api';

export default function App() {
  const [urlInput, setUrlInput] = useState('');
  const [urls, setUrls] = useState([]);
  const [latestShortened, setLatestShortened] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  const fetchUrls = async () => {
    try {
      const data = await getAllUrls();
      setUrls([...data].reverse());
    } catch (err) {
      console.error('Failed to fetch URLs:', err);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLatestShortened(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError('Please enter a valid URL.');
      return;
    }

    const formattedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

    try {
      setLoading(true);
      const result = await shortenUrl(formattedUrl);
      setLatestShortened(result);
      setUrlInput('');
      await fetchUrls();
    } catch (err) {
      const msg =
        err.response?.data?.originalUrl ||
        err.response?.data?.error ||
        'Could not shorten URL. Make sure the backend is running.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (shortUrl, shortCode) => {
    navigator.clipboard.writeText(shortUrl);
    setCopiedCode(shortCode);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center px-4 py-12">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 mb-4">
            <Link2 className="w-6 h-6" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            ShortLink
          </h1>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            Turn long links into clean, trackable short URLs powered by Base62 encoding.
          </p>
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xl"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Paste a long URL (e.g., https://github.com/...)"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-medium px-6 py-3 rounded-xl transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Shortening...
                </>
              ) : (
                <>
                  Shorten
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {error && (
            <p className="text-rose-400 text-sm mt-3 px-1">{error}</p>
          )}
        </form>

        {/* Latest Result Highlight */}
        {latestShortened && (
          <div className="mt-6 bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="text-xs uppercase tracking-wider text-emerald-400 font-semibold">
                Ready to share
              </span>
              <div className="flex items-center gap-2 mt-1">
                <a
                  href={latestShortened.shortUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setTimeout(fetchUrls, 800)}
                  className="text-lg font-semibold text-white hover:text-emerald-300 truncate"
                >
                  {latestShortened.shortUrl}
                </a>
                <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {latestShortened.originalUrl}
              </p>
            </div>

            <button
              onClick={() => handleCopy(latestShortened.shortUrl, latestShortened.shortCode)}
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl shrink-0 transition cursor-pointer"
            >
              {copiedCode === latestShortened.shortCode ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Link
                </>
              )}
            </button>
          </div>
        )}

        {/* Recent Links History */}
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-200">Recent Links</h2>
            <span className="text-xs text-slate-500">{urls.length} total</span>
          </div>

          {urls.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 text-center text-slate-500 text-sm">
              No links shortened yet. Paste your first URL above!
            </div>
          ) : (
            <div className="space-y-3">
              {urls.map((item) => (
                <div
                  key={item.shortCode}
                  className="bg-slate-900/60 border border-slate-800/90 hover:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <a
                        href={item.shortUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setTimeout(fetchUrls, 800)}
                        className="text-indigo-400 hover:text-indigo-300 font-medium truncate"
                      >
                        {item.shortUrl}
                      </a>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-400 truncate mt-1">
                      {item.originalUrl}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="inline-flex items-center gap-1.5 bg-slate-800/80 text-slate-300 text-xs font-medium px-3 py-1.5 rounded-lg">
                      <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                      {item.clickCount} {item.clickCount === 1 ? 'click' : 'clicks'}
                    </div>

                    <button
                      onClick={() => handleCopy(item.shortUrl, item.shortCode)}
                      className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      {copiedCode === item.shortCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}