'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Intro, links, Action, heading, pair, useCopy } from '../components/Content';
import { Input } from '../components/Fields';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v?.button || isSubmitting || !name.trim() || !email.trim() || !message.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    }, 500);
  };

  const { f, items } = useCopy(),
    { form: v, success } = f,
    subjects = items('subjects').filter((i) => i.label);
  const info = ['email', 'hours', 'office', 'social', 'help']
    .map((key) => {
      const b = f[key],
        rows = links(items(key));
      if (!b || !(heading(b) || pair(b) || b.hours || b.timezone || b.company || b.address || rows.length))
        return null;
      return (
        <section key={key} className="space-y-2">
          {b.title && <h3 className="font-semibold">{b.title}</h3>}
          <Action v={b} className="block underline" />
          <Action v={b} second className="block underline" />
          {[b.hours, b.timezone, b.company, b.address, b.description].map((t, n) =>
            t ? <p key={n}>{t}</p> : null,
          )}
          {rows.map((i) => (
            <Link className="block underline" href={i.href} key={i.id}>
              {i.label}
            </Link>
          ))}
        </section>
      );
    })
    .filter(Boolean);
  return (
    <div className="cms-page cms-stack max-w-5xl">
      <Intro v={f.intro} />
      <div className="cms-columns">
        {(f.company?.title || info.length > 0) && (
          <div className="cms-panel">
            {f.company?.title && <h2>{f.company.title}</h2>}
            {info}
          </div>
        )}
        {submitted ? (
          <div className="cms-panel" role="status">
            {success?.title && <h2>{success.title}</h2>}
            {success?.description && <p>{success.description}</p>}
            {success?.button && <button onClick={() => setSubmitted(false)}>{success.button}</button>}
          </div>
        ) : (
          v && (
            <form onSubmit={handleSubmit} className="cms-panel">
              {v.title && <h2>{v.title}</h2>}
              {v.description && <p>{v.description}</p>}
              <Input v={v} k="name" required value={name} set={setName} />
              <Input v={v} k="email" required type="email" value={email} set={setEmail} />
              {(v.phone || v.phonePlaceholder) && (
                <Input v={v} k="phone" type="tel" value={phone} set={setPhone} />
              )}
              {!!subjects.length && (
                <label>
                  {v.subject}
                  <select
                    className="block w-full border"
                    aria-label={v.subject || 'Subject'}
                    value={subject || subjects[0].id}
                    onChange={(e) => setSubject(e.target.value)}
                  >
                    {subjects.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Input v={v} k="message" type="textarea" required value={message} set={setMessage} />
              {v.button && (
                <button className="button-primary" disabled={isSubmitting}>
                  {(isSubmitting && v.submitting) || v.button}
                </button>
              )}
            </form>
          )
        )}
      </div>
    </div>
  );
}
