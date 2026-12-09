import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { checkOrderToken } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Order } from '@/models';
import { formatMoney } from '@/lib/commerce';
import CheckoutSteps from '@/components/CheckoutSteps';
export const metadata = { title: 'Order Received', robots: { index: false, follow: false } };

export default async function Page({ params }) {
  const { reference } = await params;
  const token = (await cookies()).get('airwell_receipt')?.value;
  if (!await checkOrderToken(token, reference))
    notFound();
  await connectDB();
  const order = await Order.findOne({ reference }).select('reference totalMinor currency orderStatus paymentStatus paymentMethod items').lean();
  if (!order)
    notFound();
  return <section className="container section receipt">
    <CheckoutSteps current={3}/>
    <CheckCircle2 size={60}/>
    <h1>Order received</h1>
    <p>Our team will contact you to confirm fulfilment. Payment method: cash on delivery.</p>
    <p className="reference">{order.reference}</p>
    <div className="summary">
      {order.items.map(i => <p key={i.sku}>
        <span>{i.name} × {i.qty}</span>
        <strong>{formatMoney(i.unitPriceMinor * i.qty, order.currency)}</strong>
      </p>)}
      <p className="total">
        <span>Total</span>
        <strong>{formatMoney(order.totalMinor, order.currency)}</strong>
      </p>
      <div className="receipt-status"><span>Order: <strong>{order.orderStatus}</strong></span><span>Payment: <strong>{order.paymentStatus}</strong></span></div>
    </div>
    <Link href="/products" className="btn btn-primary">Continue shopping</Link>
  </section>;
}
