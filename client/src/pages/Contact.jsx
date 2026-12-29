import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { useSiteSettings } from "../hooks/useSiteSettings";
import contactPhoto from "../assets/images/contact.webp";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Contact() {
  const settings = useSiteSettings();
  const email = settings.contactEmail || "";
  const phone = settings.phoneNumber || "";
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Name is required";
    if (!form.email.trim()) next.email = "Email is required";
    else if (!EMAIL_REGEX.test(form.email))
      next.email = "Enter a valid email format";
    if (!form.message.trim()) next.message = "Message is required";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setError("");
    try {
      await api.contact(form);
      setForm({ name: "", email: "", message: "" });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function goHome() {
    setSent(false);
    navigate("/");
  }

  function onCancel() {
    setForm({ name: "", email: "", message: "" });
    setErrors({});
    setError("");
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-2">
      <section>
        <h1 className="font-display text-4xl text-sky-800">Contact us</h1>
        <p className="mt-3 text-slate-700">
          We love helping families and classrooms find the right brain gym and learning pack.
        </p>
        <div className="mt-6 space-y-3 rounded-3xl bg-white p-6 shadow-lg">
          {email ? (
            <p>
              <strong>Email:</strong> {email}
            </p>
          ) : null}
          {phone ? (
            <p>
              <strong>Phone:</strong> {phone}
            </p>
          ) : null}
        </div>
        <img
          src={contactPhoto}
          alt="Children learning together in a colourful classroom"
          className="mt-6 h-72 w-full rounded-3xl object-cover shadow-xl"
        />
      </section>

      <form onSubmit={onSubmit} className="rounded-3xl bg-white p-6 shadow-xl">
        <label className="block font-bold">
          Name
          <input
            className="mt-1 w-full rounded-2xl border-2 border-sky-100 px-3 py-2"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        {errors.name ? (
          <p className="text-sm font-bold text-red-600">{errors.name}</p>
        ) : null}
        <label className="mt-4 block font-bold">
          Email
          <input
            type="email"
            className="mt-1 w-full rounded-2xl border-2 border-sky-100 px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>
        {errors.email ? (
          <p className="text-sm font-bold text-red-600">{errors.email}</p>
        ) : null}
        <label className="mt-4 block font-bold">
          Message
          <textarea
            rows="6"
            className="mt-1 w-full rounded-2xl border-2 border-sky-100 px-3 py-2"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
          />
        </label>
        {errors.message ? (
          <p className="text-sm font-bold text-red-600">{errors.message}</p>
        ) : null}
        {error ? (
          <p className="mt-3 rounded-2xl bg-red-100 p-3 font-bold text-red-700">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex gap-3">
          <button
            disabled={busy}
            className="rounded-2xl bg-mango px-5 py-3 font-extrabold text-white"
            type="submit"
          >
            Submit
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl bg-slate-100 px-5 py-3 font-extrabold"
          >
            Cancel
          </button>
        </div>
      </form>
      {sent ? (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-2xl">
            <h2 className="font-display text-3xl text-sky-800">Thank you for reaching out to us!</h2>
            <p className="mt-4 text-slate-700">
              We've received your message and are happy to help. We'll get back to you as soon as
              possible, within 24 hours.
            </p>
            <p className="mt-3 text-slate-700">
              Thank you for your patience. We look forward to assisting you!
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={goHome}
                className="rounded-2xl bg-mango px-6 py-3 font-extrabold text-white"
              >
                OK
              </button>
              <button
                type="button"
                onClick={goHome}
                className="rounded-2xl bg-sky px-6 py-3 font-extrabold text-white"
              >
                Go to home
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
