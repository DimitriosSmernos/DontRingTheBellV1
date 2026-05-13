import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Dumbbell,
  CalendarCheck,
  Trophy,
  ArrowRight,
  Activity,
} from "lucide-react";

const features = [
  {
    icon: <Dumbbell size={20} />,
    title: "Personalized strength plans",
    text: "Daily workouts, sets, reps, loads and coach feedback in one refined dashboard.",
  },
  {
    icon: <CalendarCheck size={20} />,
    title: "Smart reservations",
    text: "Book available coaching sessions with clean slot visibility and no double booking confusion.",
  },
  {
    icon: <Trophy size={20} />,
    title: "Progress-first experience",
    text: "Submit reports, edit notes and keep every week of training organized and visible.",
  },
];

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  return (
    <main className="hero-shell">
      <section className="hero-container hero-container--luxury hero-container--centered">
        <motion.div
          className="hero-glow hero-glow--one"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
        <motion.div
          className="hero-glow hero-glow--two"
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.2, ease: "easeOut" }}
        />

        <motion.div
          className="hero-copy hero-copy--centered"
          initial={{ opacity: 0, y: 34 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <h1 className="hero-title">Don&apos;t ring the bell.</h1>
          <p className="hero-subtitle">
            A cinematic fitness hub for training programmes, private lessons,
            reports and coach feedback.
          </p>

          <div className="hero-btns hero-btns--centered">
            {!user ? (
              <Link href="/login" className="btn--large btn--primary">
                Start training <ArrowRight size={18} />
              </Link>
            ) : (
              <Link href="/dashboard" className="btn--large btn--primary">
                Open dashboard <ArrowRight size={18} />
              </Link>
            )}
          </div>

          <motion.div
            className="hero-dashboard-preview"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18 }}
          >
            <div className="preview-header">
              <span>
                <Activity size={16} /> Today&apos;s focus
              </span>
              <strong>Strength</strong>
            </div>
            <div className="preview-bars" aria-hidden="true">
              <span style={{ width: "92%" }} />
              <span style={{ width: "74%" }} />
              <span style={{ width: "86%" }} />
            </div>
            <p>Train with clarity. Report with ease. Improve every week.</p>
          </motion.div>
        </motion.div>
      </section>

      <section className="feature-section">
        {features.map((feature, index) => (
          <motion.article
            className="feature-card"
            key={feature.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, delay: index * 0.08 }}
          >
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </motion.article>
        ))}
      </section>
    </main>
  );
}
