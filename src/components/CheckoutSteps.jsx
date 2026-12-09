import Link from 'next/link';
import { Check } from 'lucide-react';

export default function CheckoutSteps({ current = 1 }) {
  return <ol className="checkout-steps" aria-label="Order progress">
    {[[1, 'Your cart', '/cart'], [2, 'Delivery & payment', '/checkout'], [3, 'Confirmation', null]].map(([step, label, href]) => <li key={step} className={step === current ? 'current' : step < current ? 'complete' : ''} aria-current={step === current ? 'step' : undefined}>
      <span className="checkout-step-number">{step < current ? <Check size={16}/> : step}</span>
      {step < current && href ? <Link href={href}>{label}</Link> : <span>{label}</span>}
    </li>)}
  </ol>;
}
