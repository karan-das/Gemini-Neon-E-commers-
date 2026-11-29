import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import { ATELIER_LOCATIONS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { DotDisplay, MagneticButton } from '../components/DotDisplay';

const FAQS = [
  {
    q: 'How long does international shipping take?',
    a: 'Standard carbon-neutral courier arrives in 3–5 business days (complimentary on orders over $250). Express Air delivers worldwide within 1–2 business days.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'Unworn garments with original atelier tags may be returned or exchanged within 30 days using the prepaid return label enclosed in every parcel.',
  },
  {
    q: 'Do you offer private fittings or garment alterations?',
    a: 'Yes. Clients in Antwerp, Tokyo, and New York may book a private showroom fitting or request complimentary sleeve and hem tailoring on all wool coats.',
  },
];

export const ContactPage: React.FC = () => {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Sizing & Garment Advice');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Please enter your name.';
    if (!email.trim() || !email.includes('@')) next.email = 'Please enter a valid email.';
    if (message.trim().length < 10) next.message = 'Please share a brief message (at least 10 characters).';

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitted(true);
    showToast('Inquiry received by KOVA Client Care');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="border-b border-[#111111]/10 pb-8">
        <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
          CLIENT CONCIERGE
        </p>
        <DotDisplay as="h1" variant="led" className="mt-2 text-4xl sm:text-6xl">
          CONTACT US
        </DotDisplay>
        <p className="mt-4 max-w-xl text-sm sm:text-base text-[#6B6965]">
          Reach our Antwerp and Tokyo client specialists for sizing consultation, private appointments, or order assistance.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#111111]/10 bg-white p-7 sm:p-10">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#C85A32]" />
                <DotDisplay as="h2" variant="gothic" className="mt-4 text-2xl">
                  INQUIRY RECEIVED
                </DotDisplay>
                <p className="mx-auto mt-3 max-w-md text-sm text-[#6B6965]">
                  Thank you, {name}. A KOVA atelier specialist will respond to <strong>{email}</strong> within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setMessage('');
                  }}
                  className="mt-7 rounded-lg border border-[#111111]/15 px-5 py-2.5 text-xs font-medium text-[#111111] hover:border-[#111111]"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
                  DIRECT DISPATCH
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#6B6965]">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs text-[#C85A32]">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#6B6965]">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@domain.com"
                      className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    {errors.email && <p className="mt-1 text-xs text-[#C85A32]">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Subject</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  >
                    <option>Sizing & Garment Advice</option>
                    <option>Order & Delivery Inquiry</option>
                    <option>Private Showroom Appointment</option>
                    <option>Press & Archival Pulls</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Message</label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your garment reference, sizing notes, or appointment preference..."
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  {errors.message && <p className="mt-1 text-xs text-[#C85A32]">{errors.message}</p>}
                </div>

                <MagneticButton
                  type="submit"
                  className="rounded-lg bg-[#111111] px-8 py-3.5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
                >
                  Send Message
                </MagneticButton>
              </form>
            )}
          </div>
        </div>

        {/* Ateliers & FAQ Column */}
        <div className="space-y-8 lg:col-span-5">
          <div className="rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]/70 p-7">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              FLAGSHIP ATELIERS
            </h2>
            <div className="mt-5 space-y-5 divide-y divide-[#111111]/10">
              {ATELIER_LOCATIONS.map((loc) => (
                <div key={loc.city} className="pt-5 first:pt-0">
                  <p className="text-sm font-semibold text-[#111111]">
                    {loc.city} · <span className="font-normal text-[#6B6965]">{loc.role}</span>
                  </p>
                  <p className="mt-1.5 flex items-start gap-2 text-xs text-[#474540]">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B6965]" />
                    <span>{loc.address}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-xs text-[#6B6965] tabular">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{loc.phone} · {loc.hours}</span>
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-center gap-2 border-t border-[#111111]/10 pt-5 text-xs text-[#111111]">
              <Mail className="h-3.5 w-3.5 text-[#C85A32]" />
              <span>atelier@kova-house.com</span>
            </p>
          </div>

          <div className="rounded-2xl border border-[#111111]/10 bg-white p-7">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              FREQUENTLY ASKED
            </h2>
            <div className="mt-4 divide-y divide-[#111111]/10">
              {FAQS.map((item, idx) => (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between py-3.5 text-left text-xs font-medium text-[#111111]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6B6965] transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="pb-4 text-xs leading-relaxed text-[#6B6965]">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
