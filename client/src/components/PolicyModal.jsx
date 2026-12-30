export default function PolicyModal({ policy, contactEmail, onClose }) {
  if (!policy) return null;

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-slate-900/50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="border-b px-6 py-4">
          <h2 className="font-display text-2xl text-sky-800">{policy.title}</h2>
          <p className="mt-1 text-sm text-slate-500">Effective: {policy.updated}</p>
        </div>
        <div className="overflow-y-auto px-6 py-4 text-sm leading-relaxed text-slate-700">
          {policy.sections.map((section) => {
            const paragraphs = Array.isArray(section.body) ? section.body : [section.body];
            return (
              <section key={section.heading} className="mb-4">
                <h3 className="font-extrabold text-sky-900">{section.heading}</h3>
                {paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)} className="mt-2">
                    {paragraph.replace(
                      '[your email address]',
                      contactEmail || 'the contact email on this website'
                    )}
                  </p>
                ))}
              </section>
            );
          })}
          {contactEmail ? (
            <p className="mt-2 font-semibold text-sky-800">Contact / grievance: {contactEmail}</p>
          ) : null}
        </div>
        <div className="border-t px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-mango px-6 py-2.5 font-extrabold text-white"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
