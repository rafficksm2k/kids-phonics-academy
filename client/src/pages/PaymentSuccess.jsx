import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, apiBase } from '../api/client';

function filesFrom(download) {
  if (download.files?.length) return download.files;
  if (download.url) return [{ url: download.url, fileName: download.fileName, title: download.title }];
  return [];
}

function openFiles(download) {
  filesFrom(download).forEach((file, index) => {
    window.setTimeout(() => {
      const link = document.createElement('a');
      link.href = file.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      if (file.fileName) link.download = file.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }, index * 400);
  });
}

async function fetchDownload(token, attempts = 3) {
  let lastError;
  for (let i = 1; i <= attempts; i += 1) {
    try {
      return await api.download(token);
    } catch (error) {
      lastError = error;
      if (i < attempts) {
        await new Promise((resolve) => setTimeout(resolve, 500 * i));
      }
    }
  }
  throw lastError;
}

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [state, setState] = useState({ loading: true, error: '', download: null });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    async function confirm() {
      try {
        let downloadToken = token;
        const sessionId = params.get('session_id');
        if (!downloadToken && sessionId) {
          const meta = await api.confirmStripe(sessionId);
          downloadToken = meta.token;
        }
        if (!downloadToken) {
          throw new Error('Missing payment confirmation details');
        }
        const download = await fetchDownload(downloadToken);
        setState({ loading: false, error: '', download: { ...download, token: downloadToken } });
        if (filesFrom(download).length === 1) {
          openFiles(download);
        }
      } catch (error) {
        setState({
          loading: false,
          error: error.message,
          download: token ? { token, url: '', title: '' } : null
        });
      }
    }
    confirm();
  }, [params, token]);

  async function downloadAgain() {
    const downloadToken = state.download?.token || token;
    if (!downloadToken) return;
    try {
      const download = await fetchDownload(downloadToken);
      setState({ loading: false, error: '', download: { ...download, token: downloadToken } });
      openFiles(download);
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }));
    }
  }

  const files = state.download ? filesFrom(state.download) : [];

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="rounded-3xl bg-white p-8 shadow-xl">
        <h1 className="font-display text-4xl text-leaf">Payment success</h1>
        {state.loading ? <p className="mt-4">Confirming your order…</p> : null}
        {state.error ? <p className="mt-4 font-bold text-red-600">{state.error}</p> : null}
        {files.length ? (
          <>
            <p className="mt-4 text-slate-700">
              {state.download.title} is ready.
              {files.length > 1
                ? ` This offer pack includes ${files.length} PDFs. Download each one, or all at once.`
                : ' Downloads are tracked and the PDF is served after payment checks.'}
            </p>
            {files.length > 1 ? (
              <div className="mt-5 grid gap-2">
                {files.map((file) => (
                  <a
                    key={file.url}
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-2xl bg-sky px-4 py-3 font-extrabold text-white"
                  >
                    Download {file.title || file.fileName}
                  </a>
                ))}
                <a
                  href={`${apiBase()}/download/${encodeURIComponent(state.download.token || token)}?format=zip`}
                  className="rounded-full bg-mango px-6 py-3 font-extrabold text-white"
                >
                  Download all {files.length} PDFs (ZIP)
                </a>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openFiles(state.download)}
                className="mt-4 inline-block rounded-full bg-mango px-6 py-3 font-extrabold text-white"
              >
                Secure Download
              </button>
            )}
          </>
        ) : null}
        {!state.loading && (state.download?.token || token) && !files.length ? (
          <button
            type="button"
            onClick={downloadAgain}
            className="mt-6 rounded-full bg-mango px-6 py-3 font-extrabold text-white"
          >
            Try download again
          </button>
        ) : null}
        <Link to="/resources" className="mt-6 block font-bold text-sky-700">
          Back to resources
        </Link>
      </div>
    </div>
  );
}
