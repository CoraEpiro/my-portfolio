"use client";
import { useEffect } from "react";
import Image from "next/image";
import Link from 'next/link';
import ExperienceTimeline from "./components/ExperienceTimeline";
import { useLanguage } from "@/lib/i18n";

export default function HomeClient() {
  const language = useLanguage();
  const de = language === "de";
  useEffect(() => {
    // Simple scroll-triggered animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);
    setTimeout(() => {
      const scrollElements = document.querySelectorAll('.scroll-fade-in');
      scrollElements.forEach((el) => observer.observe(el));
    }, 100);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      {/* Hero Section */}
      <section className="container flex flex-col items-center justify-center text-center pt-16 pb-10 animate-fade-in">
        <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-gray-700 shadow-lg transition-all duration-500 ease-out hover:scale-110 hover:border-blue-400 animate-scale-in">
          <Image
            src="/assets/profile.jpg"
            alt="Ali Guliyev"
            fill
            className="object-cover object-top scale-110"
            style={{ objectPosition: 'center 5%' }}
            priority
          />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-2 animate-slide-up"
            style={{ animationDelay: '0.2s', animationFillMode: 'both' }}>
          Ali Guliyev
        </h1>
        <p className="text-2xl text-blue-400 font-semibold mb-1 animate-slide-up"
           style={{ animationDelay: '0.4s', animationFillMode: 'both' }}>
          {de ? "Datenanalyse & angewandte Data Science" : "Data Analytics & Applied Data Science"}
        </p>
        <p className="text-base text-gray-300 mb-4 animate-slide-up"
           style={{ animationDelay: '0.6s', animationFillMode: 'both' }}>
          {de ? "SQL • Python • Business Intelligence" : "SQL • Python • Business Intelligence"}
        </p>
        <p className="text-base text-gray-400 mb-2 animate-slide-up" 
           style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
          München, Deutschland
        </p>
      </section>
      <hr className="divider" />
      {/* About Section */}
      <section className="container text-center scroll-fade-in">
        <h2 className="text-2xl font-bold mb-3">{de ? "Über mich" : "About Me"}</h2>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-4">
          {de ? "Ich studiere Mathematics in Data Science im Master an der TUM. Bei MediaMarktSaturn habe ich mit SQL und BigQuery Analysedaten aufbereitet und Dashboards für das Marketing entwickelt. Bei Flix arbeite ich im IT-Infrastruktur-Support und am LRZ unterstütze ich die Infrastrukturüberwachung." : "I’m a Mathematics in Data Science master’s student at TUM. At MediaMarktSaturn I used SQL and BigQuery to prepare marketing data and built dashboards for the insights team. I also work in IT infrastructure at Flix and support infrastructure monitoring at LRZ."}
        </p>
        <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-4">
          {de ? "Mich interessiert, wie Daten Entscheidungen zu Nachfrage, Betrieb und Risiken verbessern. Im Teamprojekt VGI-Flexi haben wir mit Buchungsdaten vorhergesagt, welche Fahrgäste voraussichtlich nicht erscheinen." : "I’m interested in using data to improve decisions about demand, operations and risk. In our VGI-Flexi team project, we used booking data to predict passenger no-shows."}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="#labs" className="button mt-2 hover-lift">{de ? "Interaktive Demos" : "Try interactive demos"}</Link>
          <Link href="/projects#vgi-flexi" className="button mt-2 hover-lift">{de ? "Verkehrsprojekt ansehen" : "View transport analytics project"}</Link>
          <Link href="/cv" className="button mt-2 hover-lift">{de ? "Lebenslauf ansehen" : "View résumé"}</Link>
        </div>
      </section>
      <hr className="divider" />
      {/* Interactive Labs */}
      <section id="labs" className="container py-10 scroll-fade-in">
        <div className="mb-8 max-w-3xl mx-auto text-center">
          <p className="text-sm font-semibold tracking-widest uppercase text-blue-300 mb-2">{de ? "Ausprobieren statt nur lesen" : "Explore the work"}</p>
          <h2 className="text-3xl font-bold mb-3">{de ? "Interaktive Projekte" : "Interactive projects"}</h2>
          <p className="text-gray-300">{de ? "Drei eigenständige Anwendungen, die meine Interessen in Datenanalyse, mathematischer Forschung und Softwareentwicklung verbinden." : "Three standalone applications connecting my interests in data analytics, mathematical research and software engineering."}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Retail Analytics Lab",
              category: de ? "DATENANALYSE" : "DATA ANALYTICS",
              icon: "01",
              desc: de ? "Untersuche Kundenreisen, Konversionen und Kaufentscheidungen mit vollständig synthetischen Daten." : "Explore customer journeys, conversion patterns and purchasing decisions using entirely synthetic data.",
              tags: ["BI", "Analytics", "Data modelling"],
              href: "/labs/retail"
            },
            {
              title: "Sumformer vs Transformer",
              category: de ? "MATHEMATISCHE FORSCHUNG" : "MATHEMATICAL RESEARCH",
              icon: "02",
              desc: de ? "Erkunde Experimente aus meinem öffentlichen Forschungsprojekt und vergleiche Approximationsgenauigkeit und Rechenzeit." : "Explore experiments from my public research project and compare approximation accuracy and computational performance.",
              tags: ["Deep learning", "PyTorch", "Mathematics"],
              href: "/labs/sumformer"
            },
            {
              title: "Subtitle Studio",
              category: de ? "SOFTWAREENTWICKLUNG" : "SOFTWARE ENGINEERING",
              icon: "03",
              desc: de ? "Bearbeite und synchronisiere Untertitel für eigene Medien direkt im Browser." : "Create, edit and synchronize subtitles for your own media directly in the browser.",
              tags: ["Media", "Web app", "Privacy"],
              href: "/labs/lyrics"
            },
          ].map((lab) => (
            <Link key={lab.href} href={lab.href} className="group flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 hover:border-blue-400/50 hover:bg-blue-500/5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400">
              <div className="flex items-center justify-between mb-5">
                <span className="text-xs font-semibold tracking-wider text-blue-300">{lab.category}</span>
                <span className="text-2xl font-mono text-gray-500">{lab.icon}</span>
              </div>
              <h3 className="text-xl font-bold mb-2">{lab.title}</h3>
              <p className="text-sm text-gray-300 leading-relaxed mb-5">{lab.desc}</p>
              <div className="flex flex-wrap gap-2 mb-6 mt-auto">{lab.tags.map((tag) => <span key={tag} className="rounded-full bg-gray-900/80 border border-white/10 px-2.5 py-1 text-xs text-gray-300">{tag}</span>)}</div>
              <span className="text-sm font-semibold text-blue-300 group-hover:text-white">{de ? "Demo öffnen" : "Open demo"} <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
        <div className="mt-6 mx-auto max-w-3xl rounded-xl border border-blue-400/30 bg-blue-500/5 p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest font-semibold text-blue-300">{de ? "Bachelorarbeit · September 2026" : "Bachelor’s thesis · September 2026"}</p>
            <h3 className="mt-1 font-semibold">Sumformer: Universal Approximation for Efficient Transformers</h3>
          </div>
          <a href="/research/sumformer-bachelor-thesis.pdf" target="_blank" rel="noopener" className="button">{de ? "PDF lesen" : "Read thesis (PDF)"} ↗</a>
        </div>
      </section>
      <hr className="divider" />
      {/* Experience Section */}
      <section className="container scroll-fade-in">
        <h2 className="text-2xl font-bold text-center mb-8">{de ? "Berufserfahrung" : "Experience"}</h2>
        <ExperienceTimeline />
      </section>
      <hr className="divider" />
      {/* Skills Section */}
      <section className="container scroll-fade-in">
        <h2 className="text-2xl font-bold text-center mb-8">{de ? "Kenntnisse" : "Skills"}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: de ? "Modellierung und Statistik" : "Modelling & Statistics",
              skills: [
                de ? "Wahrscheinlichkeit, stochastische Prozesse, Maßtheorie" : "Probability, stochastic processes, measure theory",
                de ? "Regression, Klassifikation, Zeitreihen, Modellvalidierung" : "Regression, classification, time-series, model validation",
                "Scikit-Learn, TensorFlow, PyTorch, statsmodels"
              ]
            },
            {
              title: de ? "Programmierung und Daten" : "Programming & Data",
              skills: [
                de ? "Python (fortgeschritten), SQL, Java, C/C++" : "Python (advanced), SQL, Java, C/C++",
                "Pandas, NumPy, Matplotlib, Seaborn",
                "Docker, Git, ETL/EDA, Power BI, Tableau"
              ]
            },
            {
              title: de ? "Arbeitsweise und Sprachen" : "Working & Languages",
              skills: [
                de ? "Agile, JIRA, Confluence" : "Agile, JIRA, Confluence",
                de ? "Aserbaidschanisch, Türkisch (Muttersprache), Englisch (sehr gut)" : "Azerbaijani, Turkish (native), English (proficient)",
                de ? "Deutsch B1" : "German B1"
              ]
            }
          ].map((skillGroup, idx) => (
            <div
              key={idx}
              className="card flex flex-col items-center hover-lift"
              style={{ animationDelay: `${idx * 0.2}s` }}
            >
              <h3 className="text-lg font-semibold mb-2 text-blue-300">{skillGroup.title}</h3>
              <ul className="text-gray-300 text-sm list-disc list-inside text-center">
                {skillGroup.skills.map((skill, skillIdx) => (
                  <li key={skillIdx}>{skill}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <hr className="divider" />
      {/* My Journey Section */}
      <section className="container scroll-fade-in">
        <h2 className="text-2xl font-bold text-center mb-8">{de ? "Mein Werdegang" : "My Journey"}</h2>
        <div className="relative w-full max-w-3xl mx-auto py-8">
          {/* Central vertical line */}
          <div className="hidden md:block absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-blue-500/60 via-blue-400/30 to-transparent z-0" style={{ transform: 'translateX(-50%)' }} />
          <div className="flex flex-col gap-16 relative z-10">
            {[
              { title: "Salzburg Hackathon", subtitle: de ? "Gewonnen, 1.000 € Preisgeld" : "Winner, €1,000 prize", desc: de ? "Open-Source-Empfehlungssystem für den Tourismus" : "Smart tourism recommendation system (open-source)", date: "Nov 2024" },
              { title: "VGI Challenge", subtitle: de ? "2. Platz, 3.000 €" : "2nd place, €3,000", desc: de ? "Projekt zur Optimierung des Verkehrs in Ingolstadt" : "Transport optimization project in Ingolstadt", date: "Nov 2024" },
              { title: "Würzburg Hackathon", subtitle: de ? "1. Platz" : "1st place", desc: de ? "Für die Teilnahme an der ConsulCon25 ausgewählt" : "Qualified for the ConsulCon25 conference", date: "Nov 2024" },
              { title: "Data4Good Berlin", subtitle: de ? "1. Platz, 500 €" : "1st place, €500", desc: de ? "Kategorie beim Hackathon der Hertie School gewonnen" : "Won our category at the Hertie School hackathon", date: "Jan 2025" },
              { title: "Hack4Good Den Haag", subtitle: de ? "Gewinner der Kategorie" : "Category winner", desc: de ? "Die eigene Kategorie bei Hack4Good gewonnen" : "Won our category at Hack4Good", date: "Jan 2025" },
              { title: "ConsulCon25", subtitle: de ? "Konferenzvortrag" : "Conference speaker", desc: de ? "Das Consul Democracy Analytics Tool vorgestellt" : "Presented the Consul Democracy Analytics Tool", date: "Feb 2025" },
              { title: "European Healthcare Hackathon", subtitle: de ? "Teilnehmer" : "Participant", desc: de ? "Mit internationalen Teams in Prag angetreten" : "Competed among international teams in Prague", date: "Mar 2025" },
              { title: "Berlin Blockchain Hackathons", subtitle: de ? "Zwei 24-Stunden-Web3-Sprints" : "Two 24-hour Web3 sprints", desc: de ? "Prototypen bei zwei 24-Stunden-Blockchain-Hackathons entwickelt" : "Built prototypes in two 24-hour blockchain hackathons", date: "Jun 2025" },
              { title: "Data4Good Berlin", subtitle: de ? "1. Platz, 500 €" : "1st place, €500", desc: de ? "Titel verteidigt und zum zweiten Mal in Folge gewonnen" : "Defended the title and won first place for the second year running", date: "Jan 2026" },
              { title: "Hackathon@PMRExpo 2026", subtitle: de ? "2. Platz" : "2nd place", desc: de ? "RescueCodec: Prototyp für Notfallnachrichten über Mesh-Netzwerke" : "RescueCodec: a prototype for sending emergency messages over mesh networks", date: de ? "Nov. 2026" : "Nov 2026" },
            ].map((event, idx) => {
              const flexDir = idx % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse";
              return (
                <div
                  key={idx}
                  className={`relative flex flex-col ${flexDir} items-center justify-between w-full`}
                >
                  {/* Date - mobile */}
                  <div className="flex md:hidden mb-4 w-full justify-center">
                    <div className="rounded-full border border-blue-400/40 bg-gray-900 px-4 py-1 text-sm font-semibold text-blue-300">
                      {event.date}
                    </div>
                  </div>
                  {/* Card */}
                  <div className={`w-full md:w-1/2 px-0 md:px-8 flex flex-col items-${idx % 2 === 0 ? 'end' : 'start'}`}>
                    <div className="rounded-xl shadow-lg p-6 max-w-md w-full bg-white/5 border border-white/10 transition-shadow duration-300 hover:shadow-xl hover:border-blue-400/30">
                      <h3 className="text-lg font-bold text-white mb-1">{event.title}</h3>
                      <div className="text-blue-300 text-sm mb-1 font-semibold">{event.subtitle}</div>
                      <div className="text-gray-400 text-sm">{event.desc}</div>
                      {event.title === "Hackathon@PMRExpo 2026" && (
                        <Link href="/projects/rescuecodec" className="mt-2 inline-block text-sm text-blue-300 hover:underline">
                          {de ? "RescueCodec ansehen" : "View RescueCodec"}
                        </Link>
                      )}
                    </div>
                  </div>
                  {/* Date - desktop */}
                  <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center z-20">
                    <div className="rounded-full border border-blue-400/40 bg-gray-900 px-4 py-1 text-sm font-semibold text-blue-300 whitespace-nowrap">
                      {event.date}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <hr className="divider" />
      {/* Education Section */}
      <section className="container py-12 scroll-fade-in">
        <h2 className="text-2xl font-bold text-center mb-8">{de ? "Ausbildung" : "Education"}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              title: "M.Sc. Mathematics in Data Science",
              logo: "/assets/tum_logo.svg",
              institution: "Technical University of Munich",
              institutionUrl: "https://www.tum.de/en/",
              location: "Munich, Germany",
              dates: de ? "Okt. 2026 – heute" : "Oct 2026 – Present",
              details: [
                de ? "Masterstudium mit Schwerpunkt Mathematik und Data Science" : "Master's programme combining advanced mathematics with data science",
                de ? "Technische Universität München, München" : "Technical University of Munich, Munich"
              ]
            },
            {
              title: "B.Sc. Data Science",
              logo: "/assets/ku_logo.png",
              institution: "Catholic University of Eichstätt-Ingolstadt",
              institutionUrl: "https://www.ku.de/en",
              location: "Ingolstadt, Germany",
              dates: de ? "10/2023 – 2026" : "10/2023 – 2026",
              details: [
                de ? "Abschlussnote 1,9 auf der deutschen Notenskala" : "Final average 1.9 on the German grading scale",
                de ? "Schwerpunkt Angewandte Mathematik" : "Specialization in Applied Mathematics",
                de ? "Wichtige Fächer: Maschinelles Lernen, Deep Learning, Maßtheorie für Data Science, Wahrscheinlichkeitstheorie und Stochastik" : "Key courses: Machine Learning, Deep Learning, Measure Theory for Data Science, Probability Theory, Stochastics",
                de ? "Tutorium für Lineare Algebra I und II, rund 200 Stunden für über 120 Studierende" : "Teaching assistant for Linear Algebra I and II, about 200 hours with 120+ students"
              ]
            },
            {
              title: de ? "Mathematikstudium (ohne Abschluss)" : "Mathematics studies (no degree awarded)",
              logo: "/assets/bsu_logo.png",
              institution: "Baku State University",
              institutionUrl: "https://bsu.edu.az/en/",
              location: "Baku, Azerbaijan",
              dates: "2021–2023",
              details: [
                de ? "Vertiefte Kurse: Reelle Analysis, Abstrakte Algebra, Differentialgleichungen" : "Advanced coursework: Real Analysis, Abstract Algebra, Differential Equations",
              ]
            },
            {
              title: "Software Development Diploma",
              logo: "/assets/step_logo.png",
              institution: "STEP IT Academy",
              institutionUrl: "https://itstep.az/",
              location: "Baku, Azerbaijan",
              dates: "10/2021 – 04/2024",
              details: [
                de ? "2,5-jähriges Intensivprogramm für .NET und Python (Durchschnitt 11,3 von 12,0)" : "2.5-year intensive .NET & Python program (GPA 11.3 / 12.0)",
                de ? "Abschlussprojekt: Full-Stack-Webanwendung mit JWT-Authentifizierung und Docker-Deployment" : "Capstone: full-stack web app with JWT auth & Dockerized deployment",
                de ? "Schulung zu Agile und bewährten CI/CD-Verfahren" : "Agile & CI/CD best-practices training"
              ]
            },
            {
              title: "Junior Programming Academy",
              logo: "/assets/step_logo.png",
              institution: "STEP IT Academy",
              institutionUrl: "https://itstep.az/",
              location: "Baku, Azerbaijan",
              dates: "09/2020 – 06/2021",
              details: [
                de ? "Einjähriger Schwerpunkt Robotik und Spieleentwicklung mit Construct 2" : "1-year robotics and Construct 2 game-development track",
                de ? "Einführung in Python, Sensoren und algorithmisches Denken" : "Introduced to Python, sensors, and basic algorithmic thinking"
              ]
            }
          ].map((edu, idx) => (
            <div
              key={idx}
              className="rounded-lg bg-slate-800/60 p-6 shadow hover-lift max-w-full md:max-w-[480px] mx-auto"
            >
              <div className="flex items-start gap-4">
                {edu.logo && (
                  <Image
                    src={edu.logo}
                    alt={edu.institution + ' logo'}
                    width={48}
                    height={48}
                    className="w-12 h-12 object-contain rounded hover:scale-110 transition-transform duration-300"
                  />
                )}
                <div className="flex-1 space-y-1 pl-1 md:pl-0">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                    <span className="text-lg md:text-xl font-bold text-white mr-2">{edu.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <a href={edu.institutionUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline font-semibold hover:text-blue-300 transition-colors">
                      {edu.institution}
                    </a>
                    <span className="text-gray-400 text-sm">{de ? " · " : " · "}{de ? edu.location.replace("Germany", "Deutschland").replace("Baku, Azerbaijan", "Baku, Aserbaidschan") : edu.location}</span>
                    <span className="text-gray-500 text-xs">({edu.dates})</span>
                  </div>
                  <ul className="list-disc list-outside text-sm leading-relaxed">
                    {edu.details.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <hr className="divider" />
      {/* Certifications Section */}
      <section className="container py-12 scroll-fade-in">
        <h2 className="text-2xl font-bold text-center mb-3">{de ? "Zertifikate" : "Certifications"}</h2>
        <p className="text-center text-gray-300 mb-8">
          {de ? "Alle Zertifikate finden Sie hier:" : "A dedicated certificates archive is available here:"}
          <a href="/certificates" className="ml-2 text-blue-400 hover:underline font-semibold">{de ? "Alle Zertifikate ansehen" : "View All Certificates"}</a>
        </p>
        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2">
          {[
            {
              title: 'Google Advanced Data Analytics',
              category: de ? 'Berufszertifikat' : 'Professional Certificate',
              issued: '13 March 2026',
              image: '/certificates/google_advanced_data_analytics.png',
              verifyUrl: 'https://coursera.org/verify/professional-cert/LGR9L7X7L5RL',
            },
            {
              title: 'IBM Deep Learning with PyTorch, Keras and Tensorflow',
              category: de ? 'Spezialisierungszertifikat' : 'Specialization Certificate',
              issued: '4 May 2026',
              image: '/certificates/ibm_deep_learning_with_pytorch_keras_and_tensorflow.png',
              verifyUrl: 'https://www.coursera.org/account/accomplishments/professional-cert/23WN50BTKV7Z',
            },
          ].map((cert) => (
            <div key={cert.title} className="flex flex-col rounded-lg bg-slate-800/60 p-5 shadow">
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-[4/3] overflow-hidden rounded-lg border border-slate-600/60 bg-slate-900/80 mb-4"
              >
                <Image
                  src={cert.image}
                  alt={`${cert.title} certificate preview`}
                  fill
                  sizes="(max-width: 768px) 100vw, 430px"
                  className="object-contain object-center"
                />
              </a>
              <p className="text-xs uppercase tracking-[0.18em] text-blue-300 mb-1">{cert.category} · Coursera</p>
              <h3 className="text-lg font-bold text-white mb-1">{cert.title}</h3>
              <p className="text-sm text-gray-400 mb-4">{de ? "Ausgestellt am" : "Issued"} {de ? cert.issued.replace("March", "März").replace("May", "Mai") : cert.issued}</p>
              <a
                href={cert.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto inline-flex w-fit items-center justify-center rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 hover:bg-blue-400"
              >
                {de ? "Verifizieren" : "Verify"}
              </a>
            </div>
          ))}
        </div>
      </section>
      <hr className="divider" />
      {/* Contact Section */}
      <section className="container mx-auto px-4 py-2 scroll-fade-in">
        <h2 className="text-3xl font-bold text-center mb-12 text-white">
          {de ? "Kontakt aufnehmen" : "Get in Touch"}
        </h2>
        <div className="max-w-2xl mx-auto">
          <p className="text-center text-gray-300 mb-8">
            {de ? "Ich freue mich über neue Möglichkeiten und Kooperationen." : "I'm always open to new opportunities and collaborations."}
          </p>
          <div className="flex justify-center gap-6">
            {[
              { name: "GitHub", url: "https://github.com/CoraEpiro" },
              { name: "LinkedIn", url: "https://www.linkedin.com/in/ali-guliyev-389837238/" },
              { name: "Email", url: "mailto:aguliyev45@gmail.com" }
            ].map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target={link.name !== "Email" ? "_blank" : undefined}
                rel={link.name !== "Email" ? "noopener noreferrer" : undefined}
                className="text-gray-300 hover:text-white transition-colors duration-300"
              >
                {link.name}
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
    </>
  );
} 
