import Link from './SiteLink';
import { getSettings } from '@/server/catalog';
import { hasPolicyPlaceholders, policyPages } from '@/lib/business';
import { PageBanner } from './Sections';

export default async function PolicyPage({ policyKey }) {
  const settings = await getSettings();
  const policy = policyPages.find(item => item.key === policyKey);
  const draft = settings[policyKey]?.trim() || '';
  const content = settings.policiesApproved && !hasPolicyPlaceholders(draft) ? draft : '';

  return <>
    <PageBanner label="Policies" title={policy.title} description={`${settings.brand} business policy information.`}/>
    <section className="container section prose-panel policy-content">
      {content ? content.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>) : <>
        <h2>Policy not published yet</h2>
        <p>The business is reviewing this policy. Please contact our team with any questions before requesting a service or placing an order.</p>
      </>}
      <Link href="/contact" className="btn btn-outline">Contact our team</Link>
    </section>
  </>;
}
