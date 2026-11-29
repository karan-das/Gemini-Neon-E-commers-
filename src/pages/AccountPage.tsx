import React, { useEffect, useState } from 'react';
import { Check, LogOut, Package, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DotDisplay } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

interface AccountPageProps {
  initialTab?: 'profile' | 'orders';
}

export const AccountPage: React.FC<AccountPageProps> = ({ initialTab = 'profile' }) => {
  const {
    user,
    loginUser,
    registerUser,
    logoutUser,
    updateUserProfile,
    orders,
    navigate,
  } = useStore();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [activeTab, setActiveTab] = useState<'profile' | 'orders'>(initialTab);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(orders[0]?.id ?? null);

  // Auth form fields
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Profile editing fields
  const [profileName, setProfileName] = useState(user?.name ?? '');
  const [profilePhone, setProfilePhone] = useState(user?.phone ?? '');
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone);
    }
  }, [user]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authEmail.trim() || !authEmail.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (authMode === 'register') {
      if (!authName.trim()) {
        setAuthError('Please enter your full name.');
        return;
      }
      registerUser(authName, authEmail, authPhone);
    } else {
      loginUser(authEmail);
    }
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) return;
    updateUserProfile({ name: profileName.trim(), phone: profilePhone.trim() });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2400);
  };

  // Unauthenticated View: Login / Register
  if (!user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
                CLIENT ACCESS
              </p>
              <DotDisplay as="h1" variant="led-sm" className="mt-2 text-4xl sm:text-5xl">
                {authMode === 'login' ? 'SIGN IN' : 'REGISTER'}
              </DotDisplay>
              <p className="mt-4 text-sm leading-relaxed text-[#6B6965]">
                Access your KOVA client profile, manage saved delivery coordinates, and review your complete atelier order history.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-[#111111]/10 bg-[#ECEAE4] p-6">
              <p className="font-dot-matrix text-xs tracking-[0.14em] text-[#111111]">
                INSTANT PREVIEW ACCESS
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#6B6965]">
                Explore the authenticated member profile and seeded archive orders immediately with our sample client profile.
              </p>
              <button
                type="button"
                onClick={() => loginUser('elena@studio-nord.se', 'Elena Lindqvist')}
                className="mt-4 rounded-lg border border-[#111111] bg-white px-4 py-2 text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F5F4F1]"
              >
                Sign In as Elena Lindqvist
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#111111]/10 bg-white p-7 sm:p-10">
              <div className="inline-flex rounded-lg border border-[#111111]/10 bg-[#ECEAE4] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`rounded-md px-5 py-2 text-xs font-medium transition-colors ${
                    authMode === 'login'
                      ? 'bg-[#111111] text-[#F5F4F1]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`rounded-md px-5 py-2 text-xs font-medium transition-colors ${
                    authMode === 'register'
                      ? 'bg-[#111111] text-[#F5F4F1]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} noValidate className="mt-7 space-y-5">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium text-[#6B6965]">Full Name</label>
                    <input
                      type="text"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Elena Lindqvist"
                      className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Email Address</label>
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="name@studio.com"
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>

                {authMode === 'register' && (
                  <div>
                    <label className="block text-xs font-medium text-[#6B6965]">Telephone (Optional)</label>
                    <input
                      type="tel"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="+1 (212) 555-0194"
                      className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#6B6965]">Password</label>
                  <input
                    type="password"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>

                {authError && <p className="text-xs text-[#C85A32]">{authError}</p>}

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#111111] py-3.5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
                >
                  {authMode === 'login' ? 'Sign In to Account' : 'Create KOVA Account'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard: Profile & Order History
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="flex flex-col justify-between gap-6 border-b border-[#111111]/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
            CLIENT PORTFOLIO · MEMBER SINCE {user.memberSince.toUpperCase()}
          </p>
          <DotDisplay as="h1" variant="led-sm" className="mt-2 text-3xl sm:text-5xl">
            {user.name.toUpperCase()}
          </DotDisplay>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-[#111111]/10 bg-[#ECEAE4] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'bg-[#111111] text-[#F5F4F1]'
                  : 'text-[#6B6965] hover:text-[#111111]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'orders'
                  ? 'bg-[#111111] text-[#F5F4F1]'
                  : 'text-[#6B6965] hover:text-[#111111]'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              <span>Orders ({orders.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={logoutUser}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#111111]/15 bg-white px-4 py-2.5 text-xs font-medium text-[#111111] hover:border-[#111111] whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {activeTab === 'profile' ? (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleProfileSave}
            className="rounded-2xl border border-[#111111]/10 bg-white p-7 sm:p-9 lg:col-span-7 space-y-5"
          >
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              PERSONAL DETAILS
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#6B6965]">Full Name</label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/10 bg-[#ECEAE4]/70 px-4 py-3 text-sm text-[#6B6965]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B6965]">Telephone</label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-4 py-3 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                className="rounded-lg bg-[#111111] px-6 py-3 text-xs font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
              >
                Save Changes
              </button>
              {profileSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#C85A32]">
                  <Check className="h-4 w-4" />
                  Saved
                </span>
              )}
            </div>
          </form>

          <div className="rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]/70 p-7 sm:p-9 lg:col-span-5">
            <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
              SAVED SHIPPING ADDRESS
            </h2>
            {user.savedAddress ? (
              <div className="mt-4 space-y-1 text-sm text-[#474540]">
                <p className="font-medium text-[#111111]">{user.savedAddress.fullName}</p>
                <p>{user.savedAddress.addressLine1}</p>
                {user.savedAddress.addressLine2 && <p>{user.savedAddress.addressLine2}</p>}
                <p>
                  {user.savedAddress.city}, {user.savedAddress.state} {user.savedAddress.postalCode}
                </p>
                <p>{user.savedAddress.country}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#6B6965]">
                Your shipping destination will be automatically saved on your next checkout.
              </p>
            )}

            <div className="mt-8 border-t border-[#111111]/10 pt-6">
              <p className="font-dot-matrix text-xs tracking-[0.14em] text-[#6B6965]">
                ATELIER PRIVILEGE
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#474540]">
                Enjoy complimentary express courier on orders over $250 and priority access to numbered seasonal runs. Active code: <strong className="text-[#111111]">KOVA10</strong>.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Order History Tab */
        <div className="mt-10 space-y-5">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-[#111111]/10 bg-white p-16 text-center">
              <p className="font-dot-matrix text-lg text-[#111111]">NO ORDERS YET</p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'All' })}
                className="mt-5 rounded-full bg-[#111111] px-6 py-3 text-xs font-medium text-[#F5F4F1]"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const expanded = expandedOrderId === order.id;
              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-[#111111]/10 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedOrderId(expanded ? null : order.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#F5F4F1]/60 sm:px-8"
                  >
                    <div>
                      <p className="font-dot-matrix text-sm tracking-[0.14em] text-[#111111] tabular">
                        {order.id}
                      </p>
                      <p className="mt-1 text-xs text-[#6B6965]">
                        {order.date} · {order.items.reduce((s, i) => s + i.quantity, 0)} piece(s) · {order.deliveryMethod}
                      </p>
                    </div>

                    <div className="flex items-center gap-6">
                      <span className="text-xs font-medium text-[#C85A32]">{order.status}</span>
                      <span className="font-dot-matrix text-lg text-[#111111] tabular">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </button>

                  {expanded && (
                    <div className="border-t border-[#111111]/10 bg-[#F5F4F1]/45 px-6 py-6 sm:px-8">
                      <ul className="divide-y divide-[#111111]/8">
                        {order.items.map((item) => (
                          <li
                            key={`${item.productId}-${item.size}-${item.color}`}
                            className="flex items-center justify-between gap-4 py-3.5 first:pt-0"
                          >
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => navigate({ page: 'product', productId: item.productId })}
                                className="w-14 shrink-0 overflow-hidden rounded-lg border border-[#111111]/10"
                              >
                                <ProductImage primary={item.image} aspectClass="aspect-[3/4]" />
                              </button>
                              <div>
                                <button
                                  type="button"
                                  onClick={() => navigate({ page: 'product', productId: item.productId })}
                                  className="text-left text-sm font-medium text-[#111111] hover:text-[#C85A32]"
                                >
                                  {item.name}
                                </button>
                                <p className="text-xs text-[#6B6965]">
                                  {item.color} · Size {item.size} · Qty {item.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="text-sm font-medium text-[#111111] tabular">
                              ${(item.price * item.quantity).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-5 flex flex-wrap justify-between gap-4 border-t border-[#111111]/10 pt-4 text-xs text-[#6B6965]">
                        <span>
                          Destination: {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, {order.shippingAddress.country}
                        </span>
                        <span className="tabular">
                          Subtotal ${order.subtotal.toFixed(2)} · Tax ${order.tax.toFixed(2)} · Total ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
