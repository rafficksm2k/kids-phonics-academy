import { useEffect, useState } from 'react';
import { adminApi } from '../../api/admin';
import FileDropzone from '../../admin/FileDropzone';
import { useAdminAuth } from '../../admin/AdminAuthContext';

export default function AdminSettings() {
  const { user, applySession } = useAdminAuth();
  const [loginForm, setLoginForm] = useState({
    currentPassword: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [loginStatus, setLoginStatus] = useState('');
  const [loginError, setLoginError] = useState('');
  const [form, setForm] = useState({
    academyName: "Preethi's Playful Minds",
    contactEmail: '',
    phoneNumber: '',
    facebookUrl: '',
    instagramUrl: '',
    logoUrl: '',
    heroBannerUrl: '',
    puzzleImageUrl: '',
    footerText: ''
  });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState('');

  useEffect(() => {
    adminApi.settings().then((data) => setForm((current) => ({ ...current, ...data }))).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (user?.username) {
      setLoginForm((current) => ({ ...current, username: user.username }));
    }
  }, [user]);

  async function onSaveLogin(event) {
    event.preventDefault();
    setLoginStatus('');
    setLoginError('');
    if (loginForm.password !== loginForm.confirmPassword) {
      setLoginError('New password and confirmation do not match');
      return;
    }
    try {
      const result = await adminApi.updateCredentials({
        currentPassword: loginForm.currentPassword,
        username: loginForm.username,
        password: loginForm.password
      });
      applySession(result.username, result.token);
      setLoginForm({
        currentPassword: '',
        username: result.username,
        password: '',
        confirmPassword: ''
      });
      setLoginStatus('Admin username and password updated. Use the new login next time.');
    } catch (err) {
      setLoginError(err.message);
    }
  }

  function persistPublicCache(saved) {
    try {
      localStorage.setItem('ppm-site-settings', JSON.stringify(saved));
    } catch {
      /* ignore quota / private mode */
    }
  }

  async function removeImage(field) {
    const next = { ...form, [field]: '' };
    setForm(next);
    setStatus('');
    setError('');
    try {
      const saved = await adminApi.saveSettings(next);
      setForm((current) => ({ ...current, ...saved }));
      persistPublicCache(saved);
      setStatus('Image removed.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function upload(kind, file) {
    setUploading(kind);
    try {
      const result = await adminApi.upload('image', file, kind === 'logo' ? '?folder=logo' : '');
      const field = { logo: 'logoUrl', banner: 'heroBannerUrl', puzzle: 'puzzleImageUrl' }[kind];
      setForm((current) => ({ ...current, [field]: result.url }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading('');
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    setStatus('');
    setError('');
    try {
      const saved = await adminApi.saveSettings(form);
      setForm((current) => ({ ...current, ...saved }));
      persistPublicCache(saved);
      setStatus('Settings saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
    <form onSubmit={onSaveLogin} className="space-y-4 rounded-2xl bg-white p-6 shadow">
      <h1 className="font-display text-3xl">Admin login</h1>
      <p className="text-sm text-slate-500">
        The password in MongoDB stays hashed. Set a new username and password here — do not paste a plain password into the database.
      </p>
      <Field
        label="Current password"
        type="password"
        value={loginForm.currentPassword}
        onChange={(v) => setLoginForm({ ...loginForm, currentPassword: v })}
      />
      <Field
        label="New username"
        value={loginForm.username}
        onChange={(v) => setLoginForm({ ...loginForm, username: v })}
      />
      <Field
        label="New password"
        type="password"
        value={loginForm.password}
        onChange={(v) => setLoginForm({ ...loginForm, password: v })}
      />
      <Field
        label="Confirm new password"
        type="password"
        value={loginForm.confirmPassword}
        onChange={(v) => setLoginForm({ ...loginForm, confirmPassword: v })}
      />
      {loginError ? <p className="font-bold text-red-600">{loginError}</p> : null}
      {loginStatus ? <p className="font-bold text-green-700">{loginStatus}</p> : null}
      <button className="rounded-xl bg-slate-900 px-5 py-2 font-extrabold text-white" type="submit">
        Update login
      </button>
    </form>
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow">
      <h2 className="font-display text-3xl">Website Settings</h2>
      <Field label="Academy Name" value={form.academyName} onChange={(v) => setForm({ ...form, academyName: v })} />
      <Field label="Contact Email" value={form.contactEmail} onChange={(v) => setForm({ ...form, contactEmail: v })} />
      <Field label="Phone Number" value={form.phoneNumber} onChange={(v) => setForm({ ...form, phoneNumber: v })} />
      <Field label="Facebook URL" value={form.facebookUrl} onChange={(v) => setForm({ ...form, facebookUrl: v })} />
      <Field label="Instagram URL" value={form.instagramUrl} onChange={(v) => setForm({ ...form, instagramUrl: v })} />
      <FileDropzone
        label="Logo"
        accept="image/*"
        hint="Square logo works best — it is shown as a circle"
        previewUrl={form.logoUrl}
        previewClassName="h-24 w-24 rounded-full"
        busy={uploading === 'logo'}
        onFile={(file) => upload('logo', file)}
        onRemove={() => removeImage('logoUrl')}
      />
      <FileDropzone
        label="Hero Banner"
        accept="image/*"
        hint="Wide banner for the homepage"
        previewUrl={form.heroBannerUrl}
        busy={uploading === 'banner'}
        onFile={(file) => upload('banner', file)}
        onRemove={() => removeImage('heroBannerUrl')}
      />
      <FileDropzone
        label="Building strong banner"
        accept="image/*"
        hint="Image for the Building strong thinking skills section"
        previewUrl={form.puzzleImageUrl}
        busy={uploading === 'puzzle'}
        onFile={(file) => upload('puzzle', file)}
        onRemove={() => removeImage('puzzleImageUrl')}
      />
      <label className="block text-sm font-bold">
        Footer Text
        <textarea className="mt-1 w-full rounded-xl border px-3 py-2" rows="3" value={form.footerText} onChange={(e) => setForm({ ...form, footerText: e.target.value })} />
      </label>
      {error ? <p className="font-bold text-red-600">{error}</p> : null}
      {status ? <p className="font-bold text-green-700">{status}</p> : null}
      <button className="rounded-xl bg-sky px-5 py-2 font-extrabold text-white" type="submit">Save settings</button>
    </form>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input className="mt-1 w-full rounded-xl border px-3 py-2" type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
