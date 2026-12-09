"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";


const templates = [
	{ name: "Login & signup", type: "Authentication", accent: "blue", icon: "◉" },
	{ name: "Checkout flow", type: "Payment interface", accent: "green", icon: "▣" },
	{ name: "Lead form", type: "Business form", accent: "violet", icon: "≡" },
];

export default function LandingPage() {
	const [inquiryOpen, setInquiryOpen] = useState(false);
	const [inquiryCount, setInquiryCount] = useState(0);
	const [LoginPage, setLoginPage] = useState(false);
	const [AccountPage, setAccountPage] = useState(false);
	const [editAccountOpen, setEditAccountOpen] = useState(false);
	const [formBusy, setFormBusy] = useState(false);
	const [formError, setFormError] = useState("");
	const [accountActive, setAccountActive] = useState(false);
	const [accountMenuOpen, setAccountMenuOpen] = useState(false);
	const [accountDetails, setAccountDetails] = useState({
		id: "",
		name: "",
		email: "",
		phone: "",
		service: "",
	});

	useEffect(() => {
		fetch("/api/inquiries")
			.then((response) => response.json())
			.then((data) => setInquiryCount(data.inquiries?.length ?? 0))
			.catch(() => setInquiryCount(0));

		fetch("/api/auth/session")
			.then((response) => response.json())
			.then((data) => {
				if (data.account) {
					setAccountDetails(data.account);
					setAccountActive(true);
				}
			})
			.catch(() => setAccountActive(false));
	}, []);
	useEffect(() => {
		const error = new URLSearchParams(window.location.search).get("error");
		if (error) {
			try {
				window.history.replaceState(null, "", window.location.pathname);
			} catch {}
			// OAuth responses arrive via an external redirect, so the error can only be applied after the component mounts.
			setFormError(decodeURIComponent(error)); // eslint-disable-line react-hooks/set-state-in-effect
			setLoginPage(true);
		}
	}, []);

	return (
		<main className="public-site">
			<header className="public-nav">
				<Link href="/" className="public-brand">
					<span className="public-brand-mark"><Image src="/logo.png" alt="" width={34} height={34} priority /></span>
					<strong>ZoabyFix</strong>
				</Link>
				<nav aria-label="Public navigation">
					<Link href="#services">Services</Link>
					<Link href="/templates">Templates</Link>
					<button
						onClick={() => setInquiryOpen(true)}
						className="public-nav-button"
					>
						Get in touch
					</button>
					<div className="public-account-wrap">
						{accountActive ? (
							<button onClick={() => setAccountMenuOpen((open) => !open)} className="public-secondary account-button">
								{accountDetails.name || "Account"} <span aria-hidden="true">⌄</span>
							</button>
						) : (
							<button onClick={() => { setFormError(""); setLoginPage(true); }} className="public-secondary">Login</button>
						)}
						{accountActive && accountMenuOpen && (
							<div className="account-menu">
								<button onClick={() => { setAccountMenuOpen(false); setEditAccountOpen(true); }}>Change details</button>
								<button onClick={async () => {
									await fetch("/api/auth/logout", { method: "POST" });
									setAccountActive(false);
									setAccountMenuOpen(false);
									setAccountDetails({ id: "", name: "", email: "", phone: "", service: "" });
								}}>Log out</button>
							</div>
						)}
					</div>
				</nav>
			</header>

			<section className="public-hero">
				<div className="public-hero-copy">
					<p className="public-eyebrow">
						WEBSITES · TEMPLATES · DIGITAL PRODUCTS
					</p>
					<h1>Good websites should feel simple.</h1>
					<p className="public-lede">
						ZoabyFix builds clear, dependable websites and sells ready-to-use
						interfaces for logins, forms, and payments.
					</p>
					<div className="public-actions">
						<button
							className="public-primary"
							onClick={() => setInquiryOpen(true)}
						>
							Discuss a project <span>→</span>
						</button>
						<Link
							href="/templates"
							className="public-secondary"
						>
							Browse templates
						</Link>
					</div>
				</div>
				<div
					className="public-hero-art"
					aria-label="Website and template preview"
				>
					<div className="browser-preview">
						<div className="browser-bar">
							<i />
							<i />
							<i />
						</div>
						<div className="browser-layout">
							<aside />
							<section>
								<span />
								<b />
								<div className="browser-lines">
									<i />
									<i />
									<i />
								</div>
							</section>
						</div>
					</div>
					<div className="floating-template">
						<div className="template-mini-icon">◉</div>
						<div>
							<strong>Login template</strong>
							<span>Ready to customize</span>
						</div>
					</div>
				</div>
			</section>

			<section className="public-services" id="services">
				<div className="public-section-heading">
					<p>What we offer</p>
					<h2>Built for real business needs</h2>
				</div>
				<div className="service-grid">
					<article>
						<span className="service-number">01</span>
						<h3>Custom websites</h3>
						<p>
							Business websites and landing pages designed around your goals,
							content, and customers.
						</p>
					</article>
					<article>
						<span className="service-number">02</span>
						<h3>Template library</h3>
						<p>
							Clean starting points for login pages, forms, and checkout
							experiences.
						</p>
					</article>
					<article>
						<span className="service-number">03</span>
						<h3>Ongoing support</h3>
						<p>
							Practical updates and improvements after launch, with clear
							communication throughout.
						</p>
					</article>
				</div>
			</section>

			<section className="public-template-section">
				<div className="public-section-heading row-heading">
					<div>
						<p>Templates</p>
						<h2>Start with something solid</h2>
					</div>
					<Link href="/templates">
						View all templates <span>→</span>
					</Link>
				</div>
				<div className="public-template-grid">
					{templates.map((template) => (
						<Link
							href="/templates"
							className="public-template-card"
							key={template.name}
						>
							<div
								className={`public-template-preview ${template.accent}`}
							>
								<div className="mini-window">
									<i />
									<b />
									<span />
									<span />
								</div>
							</div>
							<div>
								<p>{template.type}</p>
								<h3>{template.name}</h3>
							</div>
						</Link>
					))}
				</div>
			</section>

			<section className="public-process">
				<div className="public-section-heading">
					<p>How it works</p>
					<h1>A straightforward path to launch</h1>
				</div>
				<div className="process-grid">
					<article>
						<span>01.</span>
						<div>
							<h3>Share the idea</h3>
							<p>
								Tell us what you need, who it is for, and what success looks
								like.
							</p>
						</div>
					</article>
					<article>
						<span>02.</span>
						<div>
							<h3>Review the direction</h3>
							<p>
								We align on the scope, structure, visual approach, and next
								steps.
							</p>
						</div>
					</article>
					<article>
						<span>03.</span>
						<div>
							<h3>Build and refine</h3>
							<p>
								You receive a working site and a clear opportunity to review and
								adjust.
							</p>
						</div>
					</article>
				</div>
			</section>

			<section className="public-contact">
				<div>
					<p>HAVE SOMETHING IN MIND?</p>
					<h2>Let’s talk about it.</h2>
					<p className="inquiry-count">
						Your inquiries:{" "}
						<strong>{inquiryCount}</strong>
					</p>
					<button onClick={() => { window.location.href = "https://api.whatsapp.com/send/?phone=%2B254706746067&text&type=phone_number&app_absent=0"; }}>
						whatsapp us
					</button>
				</div>
				<button onClick={() => setInquiryOpen(true)}>
					Send an inquiry <span>→</span>
				</button>
			</section>

			{inquiryOpen && (
				<div
					className="modal-backdrop"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setInquiryOpen(false);
					}}
				>
					<section
						className="dialog"
						role="dialog"
						aria-modal="true"
						aria-labelledby="public-inquiry-title"
					>
						<div className="dialog-heading">
							<div>
								<p>PROJECT INQUIRY</p>
								<h2 id="public-inquiry-title">Tell us what you need</h2>
							</div>
							<button
								className="dialog-close"
								onClick={() => setInquiryOpen(false)}
								aria-label="Close"
							>
								×
							</button>
						</div>
						<form
							onSubmit={async (event) => {
								event.preventDefault();
								setFormBusy(true);
								setFormError("");
								const form = new FormData(event.currentTarget);
								const response = await fetch("/api/inquiries", {
									method: "POST",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({
										name: form.get("name"),
										email: form.get("email"),
										service: form.get("service"),
										details: form.get("details"),
									}),
								});
								const data = await response.json();
								setFormBusy(false);
								if (!response.ok) {
									setFormError(data.error ?? "Unable to send inquiry.");
									return;
								}
								setInquiryCount((count) => count + 1);
								setInquiryOpen(false);
							}}
						>
							<label>
								Your name
								<input name="name" required placeholder="How should we address you?" />
							</label>
							<label>
								Email address
								<input name="email" type="email" required placeholder="you@example.com" />
							</label>
							<label>
								What can we help with?
								<select name="service" required defaultValue="">
									<option value="" disabled>Choose a service</option>
									<option>Custom website</option>
									<option>Landing page</option>
									<option>Template purchase</option>
									<option>Payment interface</option>
								</select>
							</label>
							<label>
								Details
								<textarea name="details" required rows={4} placeholder="A short description of your project" />
							</label>
							{formError && <p className="form-error" role="alert">{formError}</p>}
							<div className="dialog-actions">
								<button type="button" className="secondary-button" onClick={() => setInquiryOpen(false)}>Cancel</button>
								<button type="submit" className="primary-button" disabled={formBusy}>{formBusy ? "Sending…" : "Send inquiry"}</button>
							</div>
						</form>
					</section>
				</div>
			)}
			{LoginPage && (
				<div className="modal-backdrop" onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setLoginPage(false);
					}}>
					<section
						className="dialog"
						role="dialog"
						aria-modal="true"
						aria-labelledby="public-inquiry-title"
					>
						<div className="dialog-heading">
							<div>
								<p>Login to your account</p>
							</div>
							<button
								className="dialog-close"
								onClick={() => setLoginPage(false)}
								aria-label="Close"
							>
								×
							</button>
						</div>
						<form
							onSubmit={async (event) => {
								event.preventDefault();
								setFormBusy(true);
								setFormError("");
								const form = new FormData(event.currentTarget);
								const response = await fetch("/api/auth/login", {
									method: "POST",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
								});
								const data = await response.json();
								setFormBusy(false);
								if (!response.ok) {
									setFormError(data.error ?? "Unable to log in.");
									return;
								}
								setLoginPage(false);
								setAccountDetails({
									id: data.account.id,
									name: data.account.name,
									email: data.account.email,
									phone: "",
									service: "",
								});
								setAccountActive(true);
								fetch("/api/auth/session")
									.then((sessionResponse) => sessionResponse.json())
									.then((sessionData) => {
										if (sessionData.account) setAccountDetails(sessionData.account);
									});
							}}
						>
							<label>
								Email address
								<input name="email" type="email" required placeholder="you@example.com" />
							</label>
							<label>
								Password
								<input name="password" type="password" required placeholder="Account password" />
							</label>
							{formError && <p className="form-error" role="alert">{formError}</p>}
							<p className="form-divider"><span>Or continue with</span></p>
							<div className="social-logins">
								<button type="button" className="social-button social-button--google" onClick={() => { window.location.href = "/api/auth/google/start"; }}>
									<span className="social-button-mark">G</span> Continue with Google
								</button>
								<button type="button" className="social-button social-button--apple" onClick={() => { window.location.href = "/api/auth/apple/start"; }}>
									<span className="social-button-mark">A</span> Continue with Apple
								</button>
							</div>
							<div className="dialog-actions">
								<button type="button" className="secondary-button" onClick={() => setLoginPage(false)}>Cancel</button>
								<button type="submit" className="primary-button" disabled={formBusy}>{formBusy ? "Signing in…" : "Log in"}</button>
								<button type="button" className="primary-button-login" onClick={() => { setFormError(""); setLoginPage(false); setAccountPage(true); }}>Create account</button>
							</div>
						</form>
					</section>
				</div>
			)}
			{AccountPage && (
				<div className="modal-backdrop" onMouseDown={(event) => {
						if (event.target === event.currentTarget)
							setAccountPage(false);
					}}>
					<section
						className="dialog"
						role="dialog"
						aria-modal="true"
						aria-labelledby="public-inquiry-title"
					>
						<div className="dialog-heading">
							<div>
								<p>Create an account</p>
							</div>
							<button
								className="dialog-close"
								onClick={() => setAccountPage(false)}
								aria-label="Close"
							>
								×
							</button>
						</div>
						<form
							onSubmit={async (event) => {
								event.preventDefault();
								setFormBusy(true);
								setFormError("");
								const form = new FormData(event.currentTarget);
								const response = await fetch("/api/accounts", {
									method: "POST",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({
										name: form.get("name"),
										email: form.get("email"),
										phone: form.get("phone"),
										service: form.get("service"),
										password: form.get("password"),
										confirmPassword: form.get("confirmPassword"),
									}),
								});
								const data = await response.json();
								setFormBusy(false);
								if (!response.ok) {
									setFormError(data.error ?? "Unable to create account.");
									return;
								}
								setAccountPage(false);
								setLoginPage(true);
							}}
						>
							<label>Name<input name="name" required placeholder="Full name or company name" /></label>
							<label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label>
							<label>Phone number<input name="phone" type="tel" required placeholder="Start with the country code, +1..." /></label>
							<label>How can we help?
								<select name="service" required defaultValue="">
									<option value="" disabled>Choose a service</option>
									<option>A custom website</option>
									<option>A landing page</option>
									<option>A template purchase</option>
									<option>A payment interface</option>
								</select>
							</label>
							<label>Create a password<input name="password" type="password" minLength={8} required placeholder="At least 8 characters" /></label>
							<label>Confirm password<input name="confirmPassword" type="password" minLength={8} required placeholder="Repeat your password" /></label>
							{formError && <p className="form-error" role="alert">{formError}</p>}
							<div className="dialog-actions">
								<button type="button" className="secondary-button" onClick={() => setAccountPage(false)}>Cancel</button>
								<button type="submit" className="primary-button-login" disabled={formBusy}>{formBusy ? "Creating…" : "Create account"}</button>
							</div>
						</form>
					</section>
				</div>
			)}
			{editAccountOpen && (
				<div className="modal-backdrop" onMouseDown={(event) => {
					if (event.target === event.currentTarget) setEditAccountOpen(false);
				}}>
					<section className="dialog" role="dialog" aria-modal="true" aria-labelledby="edit-account-title">
						<div className="dialog-heading">
							<div><p>ACCOUNT DETAILS</p><h2 id="edit-account-title">Change your details</h2></div>
							<button className="dialog-close" onClick={() => setEditAccountOpen(false)} aria-label="Close">×</button>
						</div>
						<form onSubmit={async (event) => {
							event.preventDefault();
							setFormBusy(true);
							setFormError("");
							const form = new FormData(event.currentTarget);
							const response = await fetch(`/api/accounts/${accountDetails.id}`, {
								method: "PATCH",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({
									name: form.get("name"),
									email: form.get("email"),
									phone: form.get("phone"),
									service: form.get("service"),
								}),
							});
							const data = await response.json();
							setFormBusy(false);
							if (!response.ok) {
								setFormError(data.error ?? "Unable to update account.");
								return;
							}
							setAccountDetails(data.account);
							setEditAccountOpen(false);
						}}>
							<label>Name<input name="name" required defaultValue={accountDetails.name} /></label>
							<label>Email address<input name="email" type="email" required defaultValue={accountDetails.email} /></label>
							<label>Phone number<input name="phone" type="tel" required defaultValue={accountDetails.phone} /></label>
							<label>How can we help?
								<select name="service" required defaultValue={accountDetails.service}>
									<option value="" disabled>Choose a service</option>
									<option>A custom website</option>
									<option>A landing page</option>
									<option>A template purchase</option>
									<option>A payment interface</option>
								</select>
							</label>
							{formError && <p className="form-error" role="alert">{formError}</p>}
							<div className="dialog-actions">
								<button type="button" className="secondary-button" onClick={() => setEditAccountOpen(false)}>Cancel</button>
								<button type="submit" className="primary-button" disabled={formBusy}>{formBusy ? "Saving…" : "Save changes"}</button>
							</div>
						</form>
					</section>
				</div>
			)}
		</main>
	);
}
