import Link from "next/link";

const details: Record<string, { name: string; type: string; description: string }> = {
  "login-signup-starter": { name: "Login & signup starter", type: "Authentication", description: "A polished responsive authentication flow with login, signup and password reset states." },
  "checkout-flow": { name: "Checkout flow", type: "Payment interface", description: "A clear checkout experience for cart review, billing details and order confirmation." },
  "lead-capture-form": { name: "Lead capture form", type: "Business form", description: "A focused contact form for collecting useful customer details without unnecessary friction." },
  "booking-form": { name: "Booking form", type: "Scheduling", description: "A straightforward appointment request form ready to be connected to your booking system." },
};

export function generateStaticParams() {
  return Object.keys(details).map((slug) => ({ slug }));
}

export default async function TemplateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const template = details[slug];
  if (!template) return <section className="panel large-empty"><h2>Template not found</h2><Link className="secondary-button" href="/templates">Back to templates</Link></section>;

  return (
    <>
      <Link href="/templates" className="back-link">← Back to templates</Link>
      <div className="template-detail-layout">
        <section className="template-detail-preview"><div className="preview-window large"><div className="preview-dots"><i/><i/><i/></div><div className="preview-body"><span/><b/><small/><small/><button>Continue</button></div></div></section>
        <article className="template-detail-copy"><p className="eyebrow">{template.type}</p><h1>{template.name}</h1><p>{template.description}</p><div className="detail-features"><span>Responsive layout</span><span>Clean form states</span><span>Easy to customize</span></div><button className="primary-button">Request this template</button></article>
      </div>
    </>
  );
}
