import Link from "next/link";
import Image from "next/image";

const templates = [
	{
		name: "Login & signup",
		slug: "login-signup-starter",
		type: "Authentication",
		detail: "Login, signup and password reset screens",
		accent: "blue",
	},
	{
		name: "Checkout flow",
		slug: "checkout-flow",
		type: "Payment interface",
		detail: "Cart, billing and confirmation states",
		accent: "green",
	},
	{
		name: "Lead capture form",
		slug: "lead-capture-form",
		type: "Business form",
		detail: "Contact fields with clear validation",
		accent: "violet",
	},
	{
		name: "Booking form",
		slug: "booking-form",
		type: "Scheduling",
		detail: "A simple appointment request flow",
		accent: "orange",
	},
];

export default function PublicTemplatesPage() {
	return (
		<main className="public-site">
			<header className="public-nav">
				<Link href="/" className="public-brand">
					<span className="public-brand-mark">
						<Image src="/logo.png" alt="" width={34} height={34} priority />
					</span>
					<strong>ZoabyFix</strong>
				</Link>
				<nav>
					<Link href="/#services">Services</Link>
					<Link href="/templates">Templates</Link>
					<Link href="/" className="public-nav-button">
						Get in touch
					</Link>
				</nav>
			</header>
			<section className="public-catalog">
				<div className="public-section-heading">
					<p>Template library</p>
					<h1>Find a useful starting point</h1>
				</div>
				<div className="template-grid">
					{templates.map((template) => (
						<article className="template-card" key={template.slug}>
							<div className={`template-preview ${template.accent}`}>
								<div className="preview-window">
									<div className="preview-dots">
										<i />
										<i />
										<i />
									</div>
									<div className="preview-body">
										<span />
										<b />
										<small />
										<small />
									</div>
								</div>
							</div>
							<div className="template-card-body">
								<span className="template-type">{template.type}</span>
								<h2>{template.name}</h2>
								<p>{template.detail}</p>
								<Link href={`/templates/${template.slug}`}>
									View template <span>→</span>
								</Link>
							</div>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}
