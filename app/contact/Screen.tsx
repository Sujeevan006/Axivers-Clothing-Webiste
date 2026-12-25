'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Intro, links, Action, heading, pair, useCopy } from '../components/Content';
import { Input } from '../components/Fields';
import { StoreIcon } from '../components/StoreIcon';

const details = [
  ['email', 'mail'],
  ['hours', 'clock'],
  ['office', 'pin'],
  ['social', 'globe'],
  ['help', 'support'],
] as const;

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
  const info = details
    .map(([key, icon]) => {
      const b = f[key],
        rows = links(items(key));
      if (!b || !(heading(b) || pair(b) || b.hours || b.timezone || b.company || b.address || rows.length))
        return null;
      return (
        <section key={key} className="contact-detail">
          <span className="benefit-icon">
            <StoreIcon name={icon} />
          </span>
          <div>
            {b.title && <h3>{b.title}</h3>}
            <Action v={b} className="contact-link" />
            <Action v={b} second className="contact-link" />
            {[b.hours, b.timezone, b.company, b.address, b.description].map((t, n) =>
              t ? <p key={n}>{t}</p> : null,
            )}
            {!!rows.length && (
              <div className="contact-links">
                {rows.map((i) => (
                  <Link className="contact-link" href={i.href} key={i.id}>
                    {i.label}
                    {/^https:\/\//i.test(i.href) && (
                      <StoreIcon name="arrowUpRight" width={14} height={14} />
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    })
    .filter(Boolean);
  const hasDetails = !!f.company?.title || info.length > 0;
  const hasForm = submitted ? !!(success?.title || success?.description || success?.button) : !!v;
  if (!heading(f.intro) && !hasDetails && !hasForm) return null;
  return (
    <div className="cms-page cms-stack contact-page">
      <Intro v={f.intro} className="contact-intro" />
      {(hasDetails || hasForm) && (
        <div className="contact-layout">
          {hasDetails && (
            <div className="contact-details">
              {f.company?.title && <h2>{f.company.title}</h2>}
              {info}
            </div>
          )}
          {hasForm &&
            (submitted ? (
              <div className="contact-panel contact-success" role="status">
                <span className="benefit-icon">
                  <StoreIcon name="check" width={24} height={24} />
                </span>
                {success?.title && <h2>{success.title}</h2>}
                {success?.description && <p>{success.description}</p>}
                {success?.button && (
                  <button className="button-primary" onClick={() => setSubmitted(false)}>
                    {success.button}
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-panel contact-form">
                {(v.title || v.description) && (
                  <div>
                    {v.title && <h2>{v.title}</h2>}
                    {v.description && <p>{v.description}</p>}
                  </div>
                )}
                <Input v={v} k="name" autoComplete="name" required value={name} set={setName} />
                <Input
                  v={v}
                  k="email"
                  autoComplete="email"
                  required
                  type="email"
                  value={email}
                  set={setEmail}
                />
                {(v.phone || v.phonePlaceholder || subjects.length > 0) && (
                  <div className="contact-options">
                    {(v.phone || v.phonePlaceholder) && (
                      <Input v={v} k="phone" autoComplete="tel" type="tel" value={phone} set={setPhone} />
                    )}
                    {!!subjects.length && (
                      <label>
                        {v.subject && <span>{v.subject}</span>}
                        <span className="contact-select">
                          <select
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
                          <StoreIcon name="chevronDown" width={18} height={18} />
                        </span>
                      </label>
                    )}
                  </div>
                )}
                <Input v={v} k="message" type="textarea" required value={message} set={setMessage} />
                {v.button && (
                  <button className="button-primary" type="submit" disabled={isSubmitting}>
                    {(isSubmitting && v.submitting) || v.button}
                    <StoreIcon name="send" />
                  </button>
                )}
              </form>
            ))}
        </div>
      )}
    </div>
  );
}
