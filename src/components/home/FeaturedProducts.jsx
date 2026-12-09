import { ProductCard } from "../Cards";
import { SectionHeading } from "../Sections";
import ProductMarquee from "./ProductMarquee";

export default function FeaturedProducts({ products, currency }) {
  return (
    <section className="section container parts-section">
      <SectionHeading
        label="AC spare parts & accessories"
        title="Shop AC Spare Parts & Accessories"
        link="/products"
        linkLabel="View all spare parts"
      />
      {products.length > 0 && <ProductMarquee>
        <div className="parts-marquee-track">
          <div className="parts-marquee-group">
            {products.map(item => <ProductCard key={item.slug} item={item} currency={currency}/>)}
          </div>
          <div className="parts-marquee-group parts-marquee-copy" aria-label="Featured spare parts continued">
            {products.map(item => <ProductCard key={item.slug} item={item} currency={currency}/>)}
          </div>
        </div>
      </ProductMarquee>}
      {!products.length && <p>No products available yet.</p>}
    </section>
  );
}
