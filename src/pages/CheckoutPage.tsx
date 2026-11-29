import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, Truck } from 'lucide-react';
import { OrderRecord } from '../types';
import { useStore } from '../context/StoreContext';
import { DotDisplay, MagneticButton } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

type DeliveryId = 'standard' | 'express' | 'atelier';
type PaymentMethod = 'card' | 'apple' | 'invoice';

const DELIVERY_OPTIONS: Array<{
  id: DeliveryId;
  label: OrderRecord['deliveryMethod'];
  eta: string;
  cost: (subtotal: number) => number;
}> = [
  {
    id: 'standard',
    label: 'Standard Courier',
    eta: '3–5 business days · Carbon-neutral',
    cost: (sub) => (sub >= 250 ? 0 : 15),
  },
  {
    id: 'express',
    label: 'Express Air',
    eta: '1–2 business days · Priority insured',
    cost: () => 25,
  },
  {
    id: 'atelier',
    label: 'Atelier Same-Day',
    eta: 'Same-day dedicated courier (Antwerp, Tokyo, NYC)',
    cost: () => 45,
  },
];

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    discountAmount,
    getProduct,
    user,
    placeOrder,
    navigate,
  } = useStore();

  const [fullName, setFullName] = useState(user?.savedAddress?.fullName || user?.name || '');
  const [email, setEmail] = useState(user?.savedAddress?.email || user?.email || '');
  const [phone, setPhone] = useState(user?.savedAddress?.phone || user?.phone || '');
  const [addressLine1, setAddressLine1] = useState(user?.savedAddress?.addressLine1 || '');
  const [addressLine2, setAddressLine2] = useState(user?.savedAddress?.addressLine2 || '');
  const [city, setCity] = useState(user?.savedAddress?.city || '');
  const [stateRegion, setStateRegion] = useState(user?.savedAddress?.state || '');
  const [postalCode, setPostalCode] = useState(user?.savedAddress?.postalCode || '');
  const [country, setCountry] = useState(user?.savedAddress?.country || 'United States');

  const [deliveryId, setDeliveryId] = useState<DeliveryId>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardName, setCardName] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const selectedDelivery = DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];
  const shippingCost = selectedDelivery.cost(cartSubtotal);
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const tax = Math.round(discountedSubtotal * 0.08 * 100) / 100;
  const total = Math.round((discountedSubtotal + shippingCost + tax) * 100) / 100;

  const formatCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!email.trim() || !email.includes('@')) next.email = 'Valid email address is required.';
    if (!phone.trim() || phone.trim().length < 7) next.phone = 'Contact phone is required.';
    if (!addressLine1.trim()) next.addressLine1 = 'Street address is required.';
    if (!city.trim()) next.city = 'City is required.';
    if (!stateRegion.trim()) next.stateRegion = 'State or region is required.';
    if (!postalCode.trim()) next.postalCode = 'Postal code is required.';

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s/g, '');
      if (digits.length < 15) next.cardNumber = 'Enter a valid 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) next.cardExpiry = 'Use MM/YY format.';
      if (cardCvc.replace(/\D/g, '').length < 3) next.cardCvc = 'Enter 3 or 4 digit CVC.';
      if (!cardName.trim()) next.cardName = 'Name on card is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const record = placeOrder({
      shippingAddress: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        addressLine1: addressLine1.trim(),
        addressLine2: addressLine2.trim(),
        city: city.trim(),
        state: stateRegion.trim(),
        postalCode: postalCode.trim(),
        country: country.trim(),
      },
      deliveryMethod: selectedDelivery.label,
      shippingCost,
    });
    setConfirmedOrder(record);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Order Confirmation State
  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="rounded-2xl border border-[#111111]/12 bg-white p-8 sm:p-12">
          <div className="flex items-center gap-3 text-[#C85A32]">
            <CheckCircle2 className="h-6 w-6" />
            <span className="font-dot-matrix text-xs tracking-[0.18em]">ORDER CONFIRMED</span>
          </div>

          <DotDisplay as="h1" variant="led-sm" className="mt-4 text-3xl sm:text-4xl">
            THANK YOU, {confirmedOrder.shippingAddress.fullName.split(' ')[0].toUpperCase()}
          </DotDisplay>

          <p className="mt-4 text-sm leading-relaxed text-[#6B6965]">
            Order <strong className="text-[#111111] tabular">{confirmedOrder.id}</strong> has been registered with our Antwerp atelier for preparation and dispatch via{' '}
            <strong className="text-[#111111]">{confirmedOrder.deliveryMethod}</strong>. A receipt has been recorded in your Order History.
          </p>

          <div className="mt-8 divide-y divide-[#111111]/10 border-y border-[#111111]/10">
            {confirmedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex items-center justify-between py-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#111111]">{item.name}</p>
                  <p className="text-xs text-[#6B6965]">
                    {item.color} · Size {item.size} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-medium text-[#111111] tabular">
                  ${(item.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2 text-sm">
            <div className="flex justify-between text-[#6B6965]">
              <span>Shipping to</span>
              <span className="text-right text-[#111111]">
                {confirmedOrder.shippingAddress.addressLine1}, {confirmedOrder.shippingAddress.city}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-[#111111] pt-2 border-t border-[#111111]/8">
              <span>Total Paid</span>
              <span className="font-dot-matrix text-xl tabular">${confirmedOrder.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'account', tab: 'orders' })}
              className="rounded-lg bg-[#111111] px-6 py-3 text-sm font-medium text-[#F5F4F1] hover:bg-[#C85A32]"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'All' })}
              className="rounded-lg border border-[#111111]/15 px-6 py-3 text-sm font-medium text-[#111111] hover:border-[#111111]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <DotDisplay as="h1" variant="gothic" className="text-2xl">
          YOUR BAG IS EMPTY
        </DotDisplay>
        <p className="mt-3 text-sm text-[#6B6965]">
          Add items to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: 'All' })}
          className="mt-6 rounded-full bg-[#111111] px-7 py-3 text-sm font-medium text-[#F5F4F1]"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <button
        type="button"
        onClick={() => navigate({ page: 'cart' })}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#6B6965] hover:text-[#111111]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Return to Bag</span>
      </button>

      <div className="border-b border-[#111111]/10 pb-8">
        <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
          ENCRYPTED CHECKOUT
        </p>
        <DotDisplay as="h1" variant="led-sm" className="mt-2 text-4xl sm:text-5xl">
          CHECKOUT
        </DotDisplay>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Form Column */}
        <div className="space-y-8 lg:col-span-7">
          {/* 01. Customer Details */}
          <section className="rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              01. CLIENT DETAILS
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#6B6965]">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Elena Lindqvist"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.fullName && <p className="mt-1 text-xs text-[#C85A32]">{errors.fullName}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@studio.com"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-[#C85A32]">{errors.email}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Telephone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (212) 555-0194"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-[#C85A32]">{errors.phone}</p>}
              </div>
            </div>
          </section>

          {/* 02. Shipping Address */}
          <section className="rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              02. SHIPPING DESTINATION
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#6B6965]">Street Address</label>
                <input
                  type="text"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  placeholder="142 Mercer Street"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.addressLine1 && <p className="mt-1 text-xs text-[#C85A32]">{errors.addressLine1}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#6B6965]">Apartment / Suite (Optional)</label>
                <input
                  type="text"
                  value={addressLine2}
                  onChange={(e) => setAddressLine2(e.target.value)}
                  placeholder="Loft 4B"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="New York"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.city && <p className="mt-1 text-xs text-[#C85A32]">{errors.city}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">State / Province</label>
                <input
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  placeholder="NY"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.stateRegion && <p className="mt-1 text-xs text-[#C85A32]">{errors.stateRegion}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10012"
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
                {errors.postalCode && <p className="mt-1 text-xs text-[#C85A32]">{errors.postalCode}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                >
                  <option>United States</option>
                  <option>Belgium</option>
                  <option>Japan</option>
                  <option>United Kingdom</option>
                  <option>France</option>
                  <option>Germany</option>
                  <option>Denmark</option>
                </select>
              </div>
            </div>
          </section>

          {/* 03. Delivery Method */}
          <section className="rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
                03. DELIVERY METHOD
              </h2>
              <Truck className="h-4 w-4 text-[#6B6965]" />
            </div>
            <div className="mt-5 space-y-3">
              {DELIVERY_OPTIONS.map((opt) => {
                const cost = opt.cost(cartSubtotal);
                const active = deliveryId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryId(opt.id)}
                    className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? 'border-[#111111] bg-[#F5F4F1]'
                        : 'border-[#111111]/12 bg-white hover:border-[#111111]/40'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium text-[#111111]">{opt.label}</p>
                      <p className="mt-0.5 text-xs text-[#6B6965]">{opt.eta}</p>
                    </div>
                    <span className="text-sm font-medium text-[#111111] tabular">
                      {cost === 0 ? 'Complimentary' : `$${cost}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 04. Payment Interface */}
          <section className="rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
                04. PAYMENT
              </h2>
              <Lock className="h-4 w-4 text-[#6B6965]" />
            </div>

            <div className="mt-5 inline-flex rounded-lg border border-[#111111]/10 bg-[#ECEAE4] p-1">
              {[
                { id: 'card' as const, label: 'Credit / Debit Card' },
                { id: 'apple' as const, label: 'Express Pay' },
                { id: 'invoice' as const, label: 'Pay on Delivery' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    paymentMethod === m.id
                      ? 'bg-[#111111] text-[#F5F4F1]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#6B6965]">Card Number</label>
                  <div className="relative mt-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      placeholder="4242 4242 4242 4242"
                      className="w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 pr-10 text-sm text-[#111111] tabular focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                    <CreditCard className="pointer-events-none absolute top-3.5 right-3.5 h-4 w-4 text-[#6B6965]" />
                  </div>
                  {errors.cardNumber && <p className="mt-1 text-xs text-[#C85A32]">{errors.cardNumber}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Expiry Date</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                    placeholder="08/29"
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] tabular focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  {errors.cardExpiry && <p className="mt-1 text-xs text-[#C85A32]">{errors.cardExpiry}</p>}
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Security Code (CVC)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                    placeholder="842"
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] tabular focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  {errors.cardCvc && <p className="mt-1 text-xs text-[#C85A32]">{errors.cardCvc}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#6B6965]">Name on Card</label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="ELENA LINDQVIST"
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  {errors.cardName && <p className="mt-1 text-xs text-[#C85A32]">{errors.cardName}</p>}
                </div>
              </div>
            )}

            {paymentMethod === 'apple' && (
              <div className="mt-5 rounded-xl border border-[#111111]/10 bg-[#F5F4F1] p-4 text-xs leading-relaxed text-[#474540]">
                Biometric Express Checkout ready. Confirming below will authorize <strong>${total.toFixed(2)}</strong> immediately upon order placement.
              </div>
            )}

            {paymentMethod === 'invoice' && (
              <div className="mt-5 rounded-xl border border-[#111111]/10 bg-[#F5F4F1] p-4 text-xs leading-relaxed text-[#474540]">
                Pay on Delivery (Courier Settlement): Settle the total of <strong>${total.toFixed(2)}</strong> via contactless terminal or cash directly upon inspection with our courier.
              </div>
            )}
          </section>
        </div>

        {/* Right Sticky Order Summary */}
        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              ORDER SUMMARY ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>

            <ul className="mt-5 max-h-80 divide-y divide-[#111111]/8 overflow-y-auto pr-1">
              {cart.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <li
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex items-center gap-3.5 py-3.5 first:pt-0"
                  >
                    <div className="w-14 shrink-0 overflow-hidden rounded-lg border border-[#111111]/10">
                      <ProductImage primary={product.primaryImage} aspectClass="aspect-[3/4]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#111111]">{product.name}</p>
                      <p className="text-xs text-[#6B6965]">
                        {item.color} · {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#111111] tabular shrink-0">
                      ${(product.price * item.quantity).toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 space-y-2.5 border-t border-[#111111]/10 pt-5 text-sm">
              <div className="flex justify-between text-[#6B6965]">
                <span>Subtotal</span>
                <span className="tabular">${cartSubtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#C85A32]">
                  <span>Discount</span>
                  <span className="tabular">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B6965]">
                <span>{selectedDelivery.label}</span>
                <span className="tabular">{shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-[#6B6965]">
                <span>Estimated Tax (8%)</span>
                <span className="tabular">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-[#111111]/10 pt-4 text-base font-semibold text-[#111111]">
                <span>Total Due</span>
                <span className="font-dot-matrix text-xl tabular">${total.toFixed(2)}</span>
              </div>
            </div>

            <MagneticButton
              type="submit"
              className="mt-7 w-full rounded-lg bg-[#111111] py-4 px-6 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
            >
              Confirm & Place Order — ${total.toFixed(2)}
            </MagneticButton>
          </div>
        </aside>
      </form>
    </div>
  );
};
