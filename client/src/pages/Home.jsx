import { Link } from "react-router-dom";
import { useSiteSettings } from "../hooks/useSiteSettings";
import { LEVEL_BLOCKS } from "../config/levels";
import brainGym from "../assets/images/brain_gym.webp";
import activity from "../assets/images/activity.webp";

const journey = [
  {
    step: "1",
    title: "Warm up",
    text: "Start with playful brain gym games that wake up attention.",
  },
  {
    step: "2",
    title: "Focus",
    text: "Practise memory, visual perception and concentration in short bursts.",
  },
  {
    step: "3",
    title: "Think",
    text: "Stretch logic, problem-solving and flexible thinking.",
  },
  {
    step: "4",
    title: "Grow",
    text: "Celebrate progress with creative challenges children want to repeat.",
  },
];

const testimonials = [
  {
    name: "Amina, parent",
    quote:
      "Brain gym time is the favourite part of our afternoon. She asks for one more puzzle every day.",
  },
  {
    name: "Mr. Keller, teacher",
    quote:
      "The focus packs work beautifully in small groups. Children stay curious and calm.",
  },
  {
    name: "Priya, tutor",
    quote:
      "Parents love the playful PDF workbooks. Memory and thinking skills are growing together.",
  },
];

export default function Home() {
  const settings = useSiteSettings();
  const heroImage = settings.heroBannerUrl || (settings.ready ? brainGym : "");
  const activityImage = settings.puzzleImageUrl || (settings.ready ? activity : "");
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-2">
        <div>
          {/* <p className="inline-block rounded-full bg-sun px-4 py-1 text-sm font-extrabold text-sky-900">
          Playful Activities for Curious Kids
          </p> */}
          <h5 className="mt-4 font-display text-4xl leading-tight text-sky-800 sm:text-6xl">
          Playful Activities for Curious Kids
          </h5>
          <p className="mt-4 max-w-xl text-lg text-slate-700">
          From quick brain warm-ups to exciting hands-on challenges, discover a collection of screen-free printable activities that encourage focus, coordination, logical thinking and joyful learning.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/resources"
              className="rounded-full bg-mango px-6 py-3 font-extrabold text-white shadow-lg"
            >
              Browse Resources
            </Link>
            <Link
              to="/contact"
              className="rounded-full bg-sky px-6 py-3 font-extrabold text-white shadow-lg"
            >
              Contact Us
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden">
          <div className="blob absolute -left-6 -top-6 h-40 w-40 bg-sun/70" />
          <div className="blob absolute -bottom-8 -right-4 h-36 w-36 bg-leaf/60" />
          {heroImage ? (
            <img
              src={heroImage}
              alt="Children exploring colourful brain-building activities"
              className="relative z-10 aspect-[4/3] w-full rounded-[2.5rem] border-8 border-white object-cover shadow-2xl"
            />
          ) : (
            <div
              className="relative z-10 aspect-[4/3] w-full rounded-[2.5rem] border-8 border-white bg-sky-100 shadow-2xl"
              aria-hidden="true"
            />
          )}
        </div>
      </section>

      

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2">
        {activityImage ? (
          <img
            src={activityImage}
            alt="Child building thinking skills through play"
            className="h-auto w-full object-contain"
          />
        ) : (
          <div className="min-h-64 w-full rounded-3xl bg-sky-100" aria-hidden="true" />
        )}
        <div className="rounded-[2rem] bg-white p-8 shadow-xl">
          <h2 className="font-display text-3xl text-sky-800">
            Building strong thinking skills
          </h2>
          <p className="mt-4 text-slate-700">
            Preethi's Playful Mind is a learning platform that helps children
            think, explore, discover and grow. Our playful PDF workbooks
            turn brain training into a game — with memory activities,
            concentration exercises and critical-thinking challenges designed
            for young minds.
          </p>
          <p className="mt-3 text-slate-700">
            Families use our packs for early cognitive development, visual
            perception, logical thinking and creative learning through play.
            Phonics resources are available too, as a secondary collection
            inside Resources.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-center font-display text-3xl text-sky-800">
          Fun brain challenges they will love
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEVEL_BLOCKS.map((item) => (
            <Link
              key={item.title}
              to={`/resources?level=${item.subCategory}`}
              className={`${item.color} rounded-3xl p-5 text-center text-sky-950 shadow-md transition hover:-translate-y-1 hover:shadow-lg`}
            >
              <p className="text-3xl">{item.icon}</p>
              <h3 className="mt-2 font-display text-xl">{item.title}</h3>
              <p className="mt-2 flex items-center justify-center gap-1 text-sm font-semibold">
                {item.text} <span aria-hidden="true">→</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="text-center font-display text-3xl text-sky-800">
          A joyful learning journey
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {journey.map((item) => (
            <article
              key={item.step}
              className="rounded-3xl bg-white p-5 text-center shadow-lg"
            >
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-sky font-display text-2xl text-white">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-xl">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </article>
          ))}
        </div>
      </section> */}

      {/* <section className="mx-auto mb-8 max-w-6xl px-4 py-8">
        <h2 className="text-center font-display text-3xl text-sky-800">
          Happy voices
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <blockquote
              key={item.name}
              className="rounded-3xl bg-white p-6 shadow-lg"
            >
              <p className="text-slate-700">“{item.quote}”</p>
              <footer className="mt-4 font-extrabold text-mango">
                {item.name}
              </footer>
            </blockquote>
          ))}
        </div>
      </section> */}

      <section className="mx-auto mb-8 max-w-4xl overflow-hidden rounded-[2rem] bg-leaf px-6 py-8 text-center text-white shadow-xl">
        <h2 className="font-display text-3xl">
          Ready to build a brighter mind?
        </h2>
        <p className="mt-2 font-display text-xl text-sun">
          Playful PDF workbooks
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base">
          Print or use on a tablet. Every pack is built for brain training —
          memory activities, concentration exercises, critical thinking and
          cognitive development — so growing minds can practise a little every
          day.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            to="/resources"
            className="rounded-full bg-sun px-5 py-2.5 font-extrabold text-sky-900"
          >
            Browse Resources
          </Link>
          <Link
            to="/contact"
            className="rounded-full bg-white px-5 py-2.5 font-extrabold text-leaf"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
