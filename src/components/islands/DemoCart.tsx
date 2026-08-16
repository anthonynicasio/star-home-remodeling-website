import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Flower2,
  LockKeyhole,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';

type CartProduct = {
  id: string;
  name: string;
  price: number;
  image: string;
  productUrl: string;
};

type CartItem = CartProduct & {
  quantity: number;
};

type CartView = 'cart' | 'delivery' | 'review' | 'success';

const storageKey = 'caruso-demo-cart-v1';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);

export default function DemoCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<CartView>('cart');
  const [hasHydrated, setHasHydrated] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [cardMessage, setCardMessage] = useState('');
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items],
  );
  const subtotal = useMemo(
    () => items.reduce((total, item) => total + item.price * item.quantity, 0),
    [items],
  );

  useEffect(() => {
    try {
      const storedItems = window.localStorage.getItem(storageKey);
      if (storedItems) {
        setItems(JSON.parse(storedItems) as CartItem[]);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    window.localStorage.setItem(storageKey, JSON.stringify(items));
  }, [hasHydrated, items]);

  useEffect(() => {
    const handleProductClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const button = target.closest<HTMLButtonElement>('[data-demo-add-to-cart]');
      if (!button) return;

      const { productId, productName, productPrice, productImage, productUrl } = button.dataset;
      if (!productId || !productName || !productPrice || !productImage || !productUrl) return;

      const product: CartProduct = {
        id: productId,
        name: productName,
        price: Number(productPrice),
        image: productImage,
        productUrl,
      };

      setItems((currentItems) => {
        const existingItem = currentItems.find((item) => item.id === product.id);
        if (existingItem) {
          return currentItems.map((item) =>
            item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
          );
        }
        return [...currentItems, { ...product, quantity: 1 }];
      });
      setAnnouncement(`${product.name} added to your demo cart.`);
      setView('cart');
      setIsOpen(true);
    };

    document.addEventListener('click', handleProductClick);
    return () => document.removeEventListener('click', handleProductClick);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeButtonRef.current?.focus(), 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) {
      setItems((currentItems) => currentItems.filter((item) => item.id !== id));
      return;
    }
    setItems((currentItems) =>
      currentItems.map((item) => (item.id === id ? { ...item, quantity } : item)),
    );
  };

  const removeItem = (id: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== id));
  };

  const closeCart = () => {
    setIsOpen(false);
    window.setTimeout(() => setView('cart'), 250);
  };

  const handleDeliverySubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setView('review');
  };

  const finishDemo = () => {
    setItems([]);
    setIsOpen(false);
    window.setTimeout(() => setView('cart'), 250);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setView('cart');
          setIsOpen(true);
        }}
        className="relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-brand-900/15 bg-white px-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:border-brand-800/35 hover:bg-brand-50 sm:px-4"
        aria-label={`Open demo cart with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
      >
        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
        <span className="hidden xl:inline">Cart</span>
        {itemCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[0.65rem] font-bold text-white">
            {itemCount}
          </span>
        )}
      </button>

      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      {hasHydrated &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100]">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-brand-950/45 backdrop-blur-[2px]"
            onClick={closeCart}
            aria-label="Close demo cart"
          />

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-cart-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col overflow-hidden bg-canvas shadow-[-24px_0_80px_rgb(53_16_45_/_0.22)]"
          >
            <div className="flex min-h-[82px] items-center justify-between border-b border-brand-900/10 bg-white px-5 sm:px-7">
              <div className="flex items-center gap-3">
                {view !== 'cart' && view !== 'success' && (
                  <button
                    type="button"
                    onClick={() => setView(view === 'review' ? 'delivery' : 'cart')}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-900/10 text-brand-900 transition hover:bg-brand-50"
                    aria-label="Go back"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand-600">
                    Interactive prototype
                  </p>
                  <h2 id="demo-cart-title" className="font-display text-2xl font-semibold text-brand-950">
                    {view === 'cart' && 'Your flowers'}
                    {view === 'delivery' && 'Delivery details'}
                    {view === 'review' && 'Review your order'}
                    {view === 'success' && 'Demo complete'}
                  </h2>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCart}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-900/10 text-brand-900 transition hover:bg-brand-50"
                aria-label="Close demo cart"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {view === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                  {items.length === 0 ? (
                    <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
                      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-brand-800">
                        <Flower2 className="h-8 w-8" aria-hidden="true" />
                      </span>
                      <h3 className="mt-6 font-display text-3xl font-semibold text-brand-950">
                        Your cart is ready to bloom.
                      </h3>
                      <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
                        Add a favorite arrangement to preview the shopping experience.
                      </p>
                      <button type="button" onClick={closeCart} className="btn btn-primary mt-7">
                        Explore flowers
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <p className="text-sm text-muted">
                          {itemCount} {itemCount === 1 ? 'arrangement' : 'arrangements'}
                        </p>
                        <button
                          type="button"
                          onClick={() => setItems([])}
                          className="text-xs font-semibold text-brand-700 underline-offset-4 hover:underline"
                        >
                          Clear cart
                        </button>
                      </div>
                      <ul className="space-y-4">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="grid grid-cols-[6rem_1fr] gap-4 rounded-3xl border border-brand-900/10 bg-white p-3 shadow-[var(--shadow-soft)]"
                          >
                            <div className="aspect-square overflow-hidden rounded-2xl bg-brand-100">
                              <img
                                src={item.image}
                                alt=""
                                className="h-full w-full object-contain p-2 mix-blend-multiply"
                              />
                            </div>
                            <div className="min-w-0 py-1">
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <h3 className="font-display text-xl font-semibold leading-tight text-brand-950">
                                    {item.name}
                                  </h3>
                                  <p className="mt-1 text-xs text-muted">Standard arrangement</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeItem(item.id)}
                                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-brand-50 hover:text-brand-800"
                                  aria-label={`Remove ${item.name}`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              </div>
                              <div className="mt-4 flex items-center justify-between gap-3">
                                <div className="flex items-center rounded-full border border-brand-900/15 bg-canvas">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-brand-900 hover:bg-brand-100"
                                    aria-label={`Decrease ${item.name} quantity`}
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="min-w-7 text-center text-xs font-semibold" aria-live="polite">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-brand-900 hover:bg-brand-100"
                                    aria-label={`Increase ${item.name} quantity`}
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                                <span className="text-sm font-semibold text-brand-900">
                                  {formatCurrency(item.price * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {items.length > 0 && (
                  <div className="border-t border-brand-900/10 bg-white px-5 py-5 sm:px-7">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted">Estimated subtotal</span>
                      <strong className="font-display text-2xl text-brand-950">
                        {formatCurrency(subtotal)}
                      </strong>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Delivery and tax are calculated after the recipient address.
                    </p>
                    <button
                      type="button"
                      onClick={() => setView('delivery')}
                      className="btn btn-primary mt-4 w-full"
                    >
                      Continue to demo checkout
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </>
            )}

            {view === 'delivery' && (
              <form onSubmit={handleDeliverySubmit} className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                  <div className="rounded-2xl border border-brand-200 bg-brand-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-semibold text-brand-900">
                      <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                      Demo mode
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      This prototype collects no data and processes no payment.
                    </p>
                  </div>

                  <fieldset className="mt-7">
                    <legend className="text-sm font-semibold text-brand-950">How should we fulfill it?</legend>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {(['delivery', 'pickup'] as const).map((method) => (
                        <label
                          key={method}
                          className={`cursor-pointer rounded-2xl border p-4 transition ${
                            deliveryMethod === method
                              ? 'border-brand-700 bg-brand-50'
                              : 'border-brand-900/10 bg-white hover:border-brand-700/40'
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            value={method}
                            checked={deliveryMethod === method}
                            onChange={() => setDeliveryMethod(method)}
                            className="sr-only"
                          />
                          <span className="block text-sm font-semibold capitalize text-brand-950">{method}</span>
                          <span className="mt-1 block text-xs text-muted">
                            {method === 'delivery' ? 'Hand-delivered locally' : '1717 M Street NW'}
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  <label className="mt-6 block">
                    <span className="flex items-center gap-2 text-sm font-semibold text-brand-950">
                      <MapPin className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      {deliveryMethod === 'delivery' ? 'Recipient ZIP code' : 'Your ZIP code'}
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]{5}"
                      maxLength={5}
                      required
                      value={postalCode}
                      onChange={(event) => setPostalCode(event.target.value)}
                      placeholder="20036"
                      className="mt-2 min-h-12 w-full rounded-2xl border border-brand-900/15 bg-white px-4 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-700 focus:ring-2 focus:ring-brand-200"
                    />
                  </label>

                  <label className="mt-5 block">
                    <span className="flex items-center gap-2 text-sm font-semibold text-brand-950">
                      <CalendarDays className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      Preferred date
                    </span>
                    <input
                      type="date"
                      required
                      value={deliveryDate}
                      onChange={(event) => setDeliveryDate(event.target.value)}
                      className="mt-2 min-h-12 w-full rounded-2xl border border-brand-900/15 bg-white px-4 text-base text-ink outline-none transition focus:border-brand-700 focus:ring-2 focus:ring-brand-200"
                    />
                  </label>

                  <label className="mt-5 block">
                    <span className="text-sm font-semibold text-brand-950">Card message</span>
                    <span className="ml-2 text-xs text-muted">Optional</span>
                    <textarea
                      value={cardMessage}
                      onChange={(event) => setCardMessage(event.target.value)}
                      maxLength={180}
                      rows={4}
                      placeholder="Add a note to make their flowers personal..."
                      className="mt-2 w-full resize-none rounded-2xl border border-brand-900/15 bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/60 focus:border-brand-700 focus:ring-2 focus:ring-brand-200"
                    />
                    <span className="mt-1 block text-right text-xs text-muted">{cardMessage.length}/180</span>
                  </label>
                </div>
                <div className="border-t border-brand-900/10 bg-white px-5 py-5 sm:px-7">
                  <button type="submit" className="btn btn-primary w-full">
                    Review demo order
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {view === 'review' && (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
                  <div className="rounded-3xl bg-[linear-gradient(145deg,#f4e7ef,#fffaf5)] p-5">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm text-muted">Order total preview</span>
                      <strong className="font-display text-3xl text-brand-950">{formatCurrency(subtotal)}</strong>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted">
                      Final delivery fees and tax will be calculated by the future commerce API.
                    </p>
                  </div>

                  <div className="mt-6 rounded-3xl border border-brand-900/10 bg-white p-5">
                    <h3 className="text-sm font-semibold text-brand-950">Fulfillment</h3>
                    <dl className="mt-4 space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Method</dt>
                        <dd className="font-semibold capitalize text-brand-950">{deliveryMethod}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">ZIP code</dt>
                        <dd className="font-semibold text-brand-950">{postalCode}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted">Preferred date</dt>
                        <dd className="font-semibold text-brand-950">{deliveryDate}</dd>
                      </div>
                    </dl>
                    {cardMessage && (
                      <div className="mt-5 border-t border-brand-900/10 pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">Card message</p>
                        <p className="mt-2 font-display text-xl italic leading-7 text-brand-950">“{cardMessage}”</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 space-y-3">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between gap-4 text-sm">
                        <span className="text-muted">
                          {item.quantity} × {item.name}
                        </span>
                        <span className="font-semibold text-brand-950">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="border-t border-brand-900/10 bg-white px-5 py-5 sm:px-7">
                  <button type="button" onClick={() => setView('success')} className="btn btn-primary w-full">
                    Complete demo order
                    <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <p className="mt-2 text-center text-[0.7rem] text-muted">No order or payment will be submitted.</p>
                </div>
              </div>
            )}

            {view === 'success' && (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-sage-100 text-sage-800">
                  <Check className="h-10 w-10" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">
                  Prototype checkout complete
                </p>
                <h3 className="mt-3 max-w-sm font-display text-4xl font-semibold leading-none text-brand-950">
                  The experience is ready to bloom.
                </h3>
                <p className="mt-5 max-w-sm text-sm leading-6 text-muted">
                  This demonstrates the future cart and checkout flow. After approval, live product, delivery, order, and payment APIs can replace the demo data.
                </p>
                <button type="button" onClick={finishDemo} className="btn btn-primary mt-8">
                  Continue exploring
                </button>
              </div>
            )}
          </section>
          </div>,
          document.body,
        )}
    </>
  );
}
