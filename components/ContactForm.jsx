'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { motion, useAnimationControls } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/motion-preferences';
import { site } from '@/lib/site';
import { EMPTY_INQUIRY, SERVICE_OPTIONS, validateInquiry } from '@/lib/contact';
import { motionTokens, settle } from '@/lib/motion';

const ORDER = ['name', 'email', 'service', 'details'];

function FieldError({ k, errors }) {
  return errors[k] ? (
    <p id={`f-${k}-error`} className="mt-2 text-sm text-rose-200">
      {errors[k]}
    </p>
  ) : null;
}

export default function ContactForm() {
  const formRef = useRef(null);
  const reduce = usePrefersReducedMotion();
  const submitMotion = useAnimationControls();
  const [formHeight, setFormHeight] = useState(undefined);
  const [values, setValues] = useState(EMPTY_INQUIRY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle · sending · sent · error
  const [sentTo, setSentTo] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const shake = () => {
    if (reduce) return;
    const distance = motionTokens.lift;
    submitMotion.start({
      x: [0, -distance, distance / 2, 0],
      transition: { ...settle, duration: motionTokens.errorDuration },
    });
  };

  const update = (key) => (e) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((err) => ({ ...err, [key]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const found = validateInquiry(values);
    delete found.budget;
    delete found.budgetAmount;
    setErrors(found);

    const first = ORDER.find((k) => found[k]);
    if (first) {
      shake();
      const el = formRef.current?.elements.namedItem(first);
      (el && 'focus' in el ? el : el?.[0])?.focus();
      return;
    }

    // Bot trap check
    const honeypot = formRef.current?.elements.namedItem('company')?.value || '';
    if (honeypot) {
      setFormHeight(formRef.current?.offsetHeight);
      setStatus('sent');
      return;
    }

    setStatus('sending');
    setErrorMessage('');

    try {
      const res = await fetch('https://formspree.io/f/xqppwlyw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          service: values.service,
          message: values.details,
          ...(values.organization?.trim() ? { company: values.organization.trim() } : {}),
        }),
      });

      if (res.ok) {
        setFormHeight(formRef.current?.offsetHeight);
        setSentTo(values.email.trim());
        setStatus('sent');
        setValues(EMPTY_INQUIRY);
      } else {
        shake();
        const data = await res.json().catch(() => ({}));
        setErrorMessage(data.error || 'Something went wrong while sending your inquiry. Please try again.');
        setStatus('error');
      }
    } catch {
      shake();
      setErrorMessage('Network error. Please check your internet connection and try again.');
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="glass-dark flex h-full flex-col items-start justify-center rounded-[28px] p-8 sm:p-10" style={{ minHeight: formHeight }}>
        <span className="contact-success-icon grid h-12 w-12 place-items-center rounded-full bg-electric/10 text-cyan-200">
          <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={reduce ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={settle} />
          </svg>
        </span>
        <h3 className="mt-6 font-display text-3xl font-semibold text-slate-100">Inquiry sent</h3>
        <p className="mt-3 max-w-md leading-relaxed text-slate-300">
          Your inquiry was submitted. The email address you provided is <span className="wrap-anywhere font-medium text-cyan-200">{sentTo}</span>.
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus('idle')}>
          Send another inquiry
        </button>
      </div>
    );
  }

  const fieldProps = (key) => ({
    id: `f-${key}`,
    name: key,
    value: values[key],
    onChange: update(key),
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `f-${key}-error` : undefined,
    className: 'field',
  });

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="glass-dark glass-hover relative rounded-[28px] p-6 sm:p-9" aria-describedby="form-note form-privacy">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="contact-field">
          <label htmlFor="f-name" className="mb-2 block text-sm font-medium text-slate-100">
            Full name
          </label>
          <input {...fieldProps('name')} type="text" autoComplete="name" />
          <FieldError k="name" errors={errors} />
        </div>
        <div className="contact-field">
          <label htmlFor="f-email" className="mb-2 block text-sm font-medium text-slate-100">
            Email
          </label>
          <input {...fieldProps('email')} type="email" autoComplete="email" inputMode="email" placeholder="you@company.com" />
          <FieldError k="email" errors={errors} />
        </div>

        <div className="contact-field sm:col-span-2">
          <label htmlFor="f-service" className="mb-2 block text-sm font-medium text-slate-100">
            Service needed
          </label>
          <select {...fieldProps('service')}>
            <option value="" disabled>
              Choose a service
            </option>
            {SERVICE_OPTIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <FieldError k="service" errors={errors} />
        </div>

        <div className="contact-field sm:col-span-2">
          <label htmlFor="f-organization" className="mb-2 block text-sm font-medium text-slate-100">
            Company <span className="font-normal text-slate-300">(optional)</span>
          </label>
          <input {...fieldProps('organization')} value={values.organization ?? ''} type="text" autoComplete="organization" />
        </div>

        <div className="contact-field sm:col-span-2">
          <label htmlFor="f-details" className="mb-2 block text-sm font-medium text-slate-100">
            Project details
          </label>
          <textarea
            {...fieldProps('details')}
            rows={5}
            placeholder="What are you building, who is it for, and is there a deadline?"
            className="field min-h-[140px] resize-y"
          />
          <FieldError k="details" errors={errors} />
        </div>
      </div>

      {/* Bot trap: hidden from people, filled in by spam bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-company">Company</label>
        <input id="f-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <motion.button type="submit" className="contact-submit btn btn-primary" animate={submitMotion} disabled={status === 'sending'} aria-busy={status === 'sending'}>
          <span aria-hidden="true" className="contact-spinner" data-sending={status === 'sending'} />
          <span className="contact-submit-label">
            <span aria-hidden="true" className="invisible">Sending inquiry…</span>
            <span>{status === 'sending' ? 'Sending inquiry…' : 'Send inquiry'}</span>
          </span>
        </motion.button>
        <p id="form-note" className="text-sm text-slate-300">
          You can also <a href={`mailto:${site.email}`} className="font-medium text-cyan-200 underline underline-offset-2">email us directly</a>.
        </p>
      </div>

      {status === 'error' && (
        <p role="alert" className="mt-6 rounded-2xl border border-rose-400/35 bg-rose-950/60 p-4 text-sm leading-relaxed text-rose-100">
          {errorMessage}
        </p>
      )}
      <p id="form-privacy" className="mt-4 text-xs leading-relaxed text-slate-300">
        By sending this you agree to our{' '}
        <Link href="/privacy" className="font-medium text-cyan-200 underline underline-offset-2">Privacy Policy</Link>.
      </p>
    </form>
  );
}
