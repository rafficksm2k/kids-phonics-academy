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
        <div className="min-w-0">
          {/* <p className="inline-block rounded-full bg-sun px-4 py-1 text-sm font-extrabold text-sky-900">
          Playful Activities for Curious Kids
          </p> */}
          <h5 className="mt-4 max-w-full font-display text-3xl leading-tight text-sky-800 sm:text-4xl lg:whitespace-nowrap lg:text-[2.2rem]">
          Playful Activities for Curious Kids
          </h5>
          <div className="mt-4 max-w-xl space-y-3 text-lg text-slate-700">
            <p>
              Engaging, hands-on activities that encourage focus, coordination and logical thinking
              through meaningful play.
            </p>
            <p>
              From simple brain warm-ups to exciting challenges, discover fun and engaging ways to
              keep young minds active and away from screens.
            </p>
            <p>
              Short on time or looking for an easy way to recreate these activities at home? Explore
              our ready-to-print activity packs and get started with ease.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/resources"
              className="rounded-full bg-mango px-6 py-3 font-extrabold text-white shadow-lg"
            >
              Explore Activities
            </Link>
            <Link
              to="/resources?level=tryme"
              className="rounded-full bg-sky px-6 py-3 font-extrabold text-white shadow-lg"
            >
              Try for Free
            </Link>
          </div>
        </div>
        <div className="relative">
          <div className="blob pointer-events-none absolute -left-6 -top-6 h-40 w-40 bg-sun/70" />
          <div className="blob pointer-events-none absolute -bottom-8 -right-4 h-36 w-36 bg-leaf/60" />
          {heroImage ? (
            <img
              src={heroImage}
              alt="Children exploring colourful brain-building activities"
              className="relative z-10 h-auto w-full object-contain shadow-2xl"
            />
          ) : (
            <div
              className="relative z-10 aspect-[4/3] w-full rounded-[2.5rem] bg-sky-100 shadow-2xl"
              aria-hidden="true"
            />
          )}
        </div>
      </section>

      

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-2 lg:items-stretch">
        <div className="min-h-64 overflow-hidden rounded-[2rem] lg:h-full">
          {activityImage ? (
            <img
              src={activityImage}
              alt="Children exploring playful challenges and discoveries"
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="h-full min-h-64 w-full bg-sky-100" aria-hidden="true" />
          )}
        </div>
        <div className="h-full rounded-[2rem] bg-white p-6 shadow-xl sm:p-8">
          <h2 className="font-display text-3xl text-sky-800">
            Little Challenges, Big Discoveries
          </h2>
          <div className="mt-4 space-y-3 text-slate-700">
            <p>
              At Preethi's Playful Mind, we believe that learning should be engaging, enjoyable and
              free from pressure.
            </p>
            <p>
              Our activities are thoughtfully designed for ages 3 and above to support
              concentration, bilateral coordination, hand-eye coordination, visual perception and
              problem-solving skills.
            </p>
            <p>
              It's not about perfection, but about exploring new possibilities, enjoying the
              challenge and progressing at your own pace.
            </p>
            <p>
              With activities ranging from simple to challenging, everyone can explore at a level
              that suits their abilities.
            </p>
            <p>
              Each printable includes a QR code linked to a video demonstration, making it easy for
              parents and educators to guide the activities.
            </p>
          </div>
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
