'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/i18n';

type SubmitStatus = 'idle' | 'sending' | 'success' | 'error';

export default function ContactClient() {
  const de = useLanguage() === 'de';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [visibleElements, setVisibleElements] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Staggered entrance animations
    const elements = ['header', 'contact-info', 'social-links', 'form'];
    elements.forEach((element, idx) => {
      setTimeout(() => {
        setVisibleElements(prev => new Set(prev).add(element));
      }, 200 + idx * 200);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          // Web3Forms access keys are public form identifiers, not SMTP credentials.
          access_key: 'e303b40b-36b2-48f7-abd0-5f6116dfd560',
          from_name: 'Ali Guliyev Portfolio',
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: '[Portfolio] ' + formData.subject.trim(),
          message: formData.message.trim(),
          botcheck: Boolean(new FormData(e.currentTarget as HTMLFormElement).get('botcheck')),
        }),
        signal: controller.signal,
      });
      const result = await res.json();
      if (!res.ok || result.success !== true) throw new Error('Submission not confirmed');
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch {
      setStatus('error');
    } finally {
      clearTimeout(timeout);
    }
  };

  return (
    <>
      <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className={`text-center mb-12 transition-all duration-1000 ease-out ${
              visibleElements.has('header') ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-8'
            }`}>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
                {de ? 'Kontakt aufnehmen' : 'Get in Touch'}
              </h1>
              <p className="text-xl text-gray-300">
                {de ? 'Sie haben eine Frage oder möchten zusammenarbeiten? Schreiben Sie mir gerne.' : 'Have a question or want to work together? Feel free to reach out.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Contact Information */}
              <div className="space-y-8">
                <div className={`bg-white/5 backdrop-blur-lg rounded-xl p-6 transition-all duration-700 ease-out ${
                  visibleElements.has('contact-info') ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
                }`}>
                  <h3 className="text-xl font-semibold text-white mb-4">{de ? 'Kontaktinformationen' : 'Contact Information'}</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-300">Email</p>
                        <a href="mailto:aguliyev45@gmail.com" className="text-blue-400 hover:text-blue-300 transition-colors duration-300 hover:underline">
                          aguliyev45@gmail.com
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 group">
                      <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-gray-300">{de ? 'Standort' : 'Location'}</p>
                        <p className="text-white">{de ? 'München, Deutschland' : 'Munich, Germany'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`bg-white/5 backdrop-blur-lg rounded-xl p-6 transition-all duration-700 ease-out ${
                  visibleElements.has('social-links') ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'
                }`} style={{ transitionDelay: '200ms' }}>
                  <h3 className="text-xl font-semibold text-white mb-4">{de ? 'Vernetzen Sie sich mit mir' : 'Connect with Me'}</h3>
                  <div className="flex gap-4">
                    <a
                      href="https://github.com/CoraEpiro"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={de ? 'GitHub-Profil' : 'GitHub profile'}
                      className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/15 transition-colors duration-300 group"
                    >
                      <svg className="w-5 h-5 text-white group-hover:text-blue-400 transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                      </svg>
                    </a>
                    <a
                      href="https://www.linkedin.com/in/ali-guliyev-389837238/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={de ? 'LinkedIn-Profil' : 'LinkedIn profile'}
                      className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/15 transition-colors duration-300 group"
                    >
                      <svg className="w-5 h-5 text-white group-hover:text-blue-400 transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className={`transition-all duration-700 ease-out ${
                visibleElements.has('form') ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
              }`}>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <input type="checkbox" name="botcheck" className="hidden" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
                  {[
                    { id: 'name', label: de ? 'Name' : 'Name', type: 'text', placeholder: de ? 'Ihr Name' : 'Your name' },
                    { id: 'email', label: 'Email', type: 'email', placeholder: de ? 'ihre.email@beispiel.de' : 'your.email@example.com' },
                    { id: 'subject', label: de ? 'Betreff' : 'Subject', type: 'text', placeholder: de ? 'Wie kann ich helfen?' : 'How can I help?' }
                  ].map((field, idx) => (
                    <div
                      key={field.id}
                      className={`transition-all duration-500 ease-out ${
                        visibleElements.has('form') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                      }`}
                      style={{ transitionDelay: `${600 + idx * 100}ms` }}
                    >
                      <label htmlFor={field.id} className="block text-sm font-medium text-gray-300 mb-2">
                        {field.label}
                      </label>
                      <input
                        type={field.type}
                        id={field.id}
                        name={field.id}
                        maxLength={field.id === 'subject' ? 200 : 254}
                        value={formData[field.id as keyof typeof formData]}
                        onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300"
                        placeholder={field.placeholder}
                        required
                      />
                    </div>
                  ))}

                  <div className={`transition-all duration-500 ease-out ${
                    visibleElements.has('form') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`} style={{ transitionDelay: '900ms' }}>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                      {de ? 'Nachricht' : 'Message'}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      maxLength={10000}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-300 resize-none"
                      placeholder={de ? 'Ihre Nachricht …' : 'Your message...'}
                      required
                    />
                  </div>

                  <div className={`transition-all duration-500 ease-out ${
                    visibleElements.has('form') ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                  }`} style={{ transitionDelay: '1000ms' }}>
                    <button
                      type="submit"
                      disabled={status === 'sending'}
                      className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-colors duration-300 text-lg font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {status === 'sending' ? (de ? 'Wird gesendet …' : 'Sending…') : (de ? 'Nachricht senden' : 'Send Message')}
                    </button>

                    <div aria-live="polite">
                      {status === 'success' && (
                        <p className="mt-4 text-sm text-green-400">
                          {de ? 'Vielen Dank. Ihre Nachricht wurde gesendet. Ich melde mich bald bei Ihnen.' : <>Thank you. Your message has been sent. I&apos;ll get back to you soon.</>}
                        </p>
                      )}
                      {status === 'error' && (
                        <p className="mt-4 text-sm text-red-400">
                          {de ? 'Beim Senden ist ein Fehler aufgetreten. Schreiben Sie mir direkt an ' : 'Something went wrong sending your message. Please email me directly at '}
                          <a href="mailto:aguliyev45@gmail.com" className="underline hover:text-red-300">
                            aguliyev45@gmail.com
                          </a>.
                        </p>
                      )}
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
