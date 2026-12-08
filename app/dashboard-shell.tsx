"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

const navItems = [
	{ label: "Overview", href: "/dashboard", icon: "grid" },
	{ label: "Web projects", href: "/dashboard/projects", icon: "folder" },
	{ label: "Templates", href: "/dashboard/templates", icon: "layers" },
	{ label: "Clients", href: "/dashboard/clients", icon: "users" },
	{ label: "Inquiries", href: "/dashboard/inquiries", icon: "bell" },
];

function Icon({ name, size = 20 }: { name: string; size?: number }) {
	const common = {
		width: size,
		height: size,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.8,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const,
	};
	const paths: Record<string, React.ReactNode> = {
		grid: (
			<>
				<rect x="3" y="3" width="7" height="7" rx="2" />
				<rect x="14" y="3" width="7" height="7" rx="2" />
				<rect x="3" y="14" width="7" height="7" rx="2" />
				<rect x="14" y="14" width="7" height="7" rx="2" />
			</>
		),
		folder: (
			<path d="M3 7.5v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2H12l-2-3H5a2 2 0 0 0-2 2v1Z" />
		),
		layers: (
			<>
				<path d="m12 3-9 5 9 5 9-5-9-5Z" />
				<path d="m3 12 9 5 9-5" />
				<path d="m3 16 9 5 9-5" />
			</>
		),
		bag: (
			<>
				<path d="M6 8h12l1 13H5L6 8Z" />
				<path d="M9 9V6a3 3 0 0 1 6 0v3" />
			</>
		),
		users: (
			<>
				<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
				<circle cx="9" cy="7" r="4" />
				<path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
			</>
		),
		search: (
			<>
				<circle cx="11" cy="11" r="7" />
				<path d="m20 20-4-4" />
			</>
		),
		bell: (
			<>
				<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
				<path d="M10 21h4" />
			</>
		),
		plus: <path d="M12 5v14M5 12h14" />,
		arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
	};
	return (
		<svg {...common} aria-hidden="true">
			{paths[name]}
		</svg>
	);
}

export default function DashboardShell({ children }: { children: React.ReactNode }) {
	const pathname = usePathname();
	const router = useRouter();
	const [isProjectDialogOpen, setProjectDialogOpen] = useState(false);
	const [isNotificationsOpen, setNotificationsOpen] = useState(false);
	const [isProfileOpen, setProfileOpen] = useState(false);
	const [staffRegistrationOpen, setStaffRegistrationOpen] = useState(false);
	const [staffManagementOpen, setStaffManagementOpen] = useState(false);
	const [staffError, setStaffError] = useState("");
	const [staffBusy, setStaffBusy] = useState(false);
	const [isSuperAdmin, setIsSuperAdmin] = useState(false);
	const [staffMembers, setStaffMembers] = useState<Array<{ id: string; name: string; email: string; mustResetPassword: boolean }>>([]);

	useEffect(() => {
		const openProject = () => setProjectDialogOpen(true);
		window.addEventListener("zoabyfix:open-project", openProject);
		return () => {
			window.removeEventListener("zoabyfix:open-project", openProject);
		};
	}, []);

	useEffect(() => {
		fetch("/api/staff/session")
			.then((response) => response.json())
			.then((data) => setIsSuperAdmin(Boolean(data.isSuperAdmin)));
	}, []);

	return (
		<main className="dashboard-shell">
			<aside className="sidebar">
				<Link href="/" className="brand">
					<div className="brand-mark">
						<Image src="/logo.png" alt="" width={36} height={36} priority />
					</div>
					<span>ZoabyFix</span>
				</Link>
				<nav className="nav-list" aria-label="Main navigation">
					{navItems.map((item) => (
						<Link
							className={`nav-item ${pathname === item.href ? "active" : ""}`}
							href={item.href}
							key={item.href}
						>
							<Icon name={item.icon} />
							<span>{item.label}</span>
						</Link>
					))}
				</nav>
				<div className="sidebar-bottom">
					<div className="help-card">
						<strong>Start something new</strong>
						<p>Create a project and keep its work and status together.</p>
						<button onClick={() => setProjectDialogOpen(true)}>
							Create project <Icon name="arrow" size={15} />
						</button>
					</div>
					<div className="profile">
						<div className="avatar">ZF</div>
						<div>
							<strong>ZoabyFix</strong>
							<span>Workspace</span>
						</div>
						<div className="profile-menu-wrap">
							<button aria-label="Open profile menu" onClick={() => setProfileOpen((open) => !open)}>•••</button>
							{isProfileOpen && <div className="small-menu">{isSuperAdmin && <><button onClick={() => { setProfileOpen(false); setStaffRegistrationOpen(true); setStaffError(""); }}>Register staff</button><button onClick={async () => { setProfileOpen(false); const response = await fetch("/api/staff/members"); const data = await response.json(); setStaffMembers(data.members ?? []); setStaffManagementOpen(true); }}>Manage staff</button></>}<button onClick={async () => { await fetch("/api/staff/logout", { method: "POST" }); router.push("/staff/login"); }}>Log out</button></div>}
						</div>
					</div>
				</div>
			</aside>

			<section className="workspace">
				<header className="topbar">
					<Link href="/" className="mobile-brand">
						<div className="brand-mark">
							<Image src="/logo.png" alt="" width={36} height={36} />
						</div>
						<span>ZoabyFix</span>
					</Link>
					<label className="search-box">
						<Icon name="search" size={19} />
						<input
							placeholder="Search this workspace"
							aria-label="Search"
						/>
					</label>
					<div className="top-actions">
						<button className="icon-button" aria-label="Notifications" onClick={() => setNotificationsOpen((open) => !open)}>
							<Icon name="bell" />
						</button>
						{isNotificationsOpen && <div className="notification-menu"><strong>Notifications</strong><p>You are all caught up.</p></div>}
						<button
							className="primary-button"
							onClick={() => setProjectDialogOpen(true)}
						>
							<Icon name="plus" size={18} /> Start a project
						</button>
					</div>
				</header>
				<div className="content">{children}</div>
			</section>

			{isProjectDialogOpen && (
				<div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setProjectDialogOpen(false); }}>
					<section className="dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title">
						<div className="dialog-heading"><div><p>NEW PROJECT</p><h2 id="project-dialog-title">Tell us what you need</h2></div><button className="dialog-close" onClick={() => setProjectDialogOpen(false)} aria-label="Close">×</button></div>
						<form onSubmit={async (event) => {
							event.preventDefault();
							const form = new FormData(event.currentTarget);
							const response = await fetch("/api/projects", {
								method: "POST",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({
									name: form.get("name"),
									type: form.get("type"),
									details: form.get("details"),
								}),
							});
							if (response.ok) {
								setProjectDialogOpen(false);
								window.dispatchEvent(new Event("zoabyfix:project-created"));
							}
						}}>
							<label>Project name<input name="name" required placeholder="e.g. Company website" /></label>
							<label>Project type<select name="type" required defaultValue=""><option value="" disabled>Choose a type</option><option>Business website</option><option>Landing page</option><option>Web app</option><option>Payment interface</option></select></label>
							<label>A few details<textarea name="details" rows={4} placeholder="What should the website do?" /></label>
							<div className="dialog-actions"><button type="button" className="secondary-button" onClick={() => setProjectDialogOpen(false)}>Cancel</button><button type="submit" className="primary-button">Create project</button></div>
						</form>
					</section>
				</div>
			)}

			{staffRegistrationOpen && (
				<div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setStaffRegistrationOpen(false); }}>
					<section className="dialog" role="dialog" aria-modal="true" aria-labelledby="staff-register-title">
						<div className="dialog-heading"><div><p>SUPER-ADMIN ACTION</p><h2 id="staff-register-title">Register staff member</h2></div><button className="dialog-close" onClick={() => setStaffRegistrationOpen(false)} aria-label="Close">×</button></div>
						<form onSubmit={async (event) => {
							event.preventDefault();
							setStaffBusy(true);
							setStaffError("");
							const form = new FormData(event.currentTarget);
							const response = await fetch("/api/staff/members", {
								method: "POST",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({ name: form.get("name"), email: form.get("email"), passphrase: form.get("passphrase") }),
							});
							const data = await response.json();
							setStaffBusy(false);
							if (!response.ok) { setStaffError(data.error ?? "Unable to register staff."); return; }
							setStaffRegistrationOpen(false);
						}}>
							<label>Staff name<input name="name" required placeholder="Full name" /></label>
							<label>Staff email<input name="email" type="email" required placeholder="staff@example.com" /></label>
							<label>Super-admin passphrase<input name="passphrase" type="password" required placeholder="Enter the admin passphrase" /></label>
							<label>One-time password<input value="staff@zoabyfix" readOnly /></label>
							{staffError && <p className="form-error" role="alert">{staffError}</p>}
							<div className="dialog-actions"><button type="button" className="secondary-button" onClick={() => setStaffRegistrationOpen(false)}>Cancel</button><button type="submit" className="primary-button" disabled={staffBusy}>{staffBusy ? "Registering…" : "Register staff"}</button></div>
						</form>
					</section>
				</div>
			)}

			{staffManagementOpen && (
				<div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setStaffManagementOpen(false); }}>
					<section className="dialog staff-management-dialog" role="dialog" aria-modal="true" aria-labelledby="staff-management-title">
						<div className="dialog-heading"><div><p>SUPER-ADMIN</p><h2 id="staff-management-title">Manage staff</h2></div><button className="dialog-close" onClick={() => setStaffManagementOpen(false)} aria-label="Close">×</button></div>
						{staffMembers.length ? (
							<div className="staff-member-list">
								{staffMembers.map((member) => (
									<div className="staff-member-row" key={member.id}>
										<div><strong>{member.name}</strong><span>{member.email}</span><small>{member.mustResetPassword ? "Awaiting password reset" : "Active"}</small></div>
										<button type="button" className="secondary-button staff-remove-button" onClick={async () => {
											if (!window.confirm(`Remove ${member.name} from the staff portal?`)) return;
											const response = await fetch(`/api/staff/members/${member.id}`, { method: "DELETE" });
											if (response.ok) setStaffMembers((current) => current.filter((item) => item.id !== member.id));
										}}>Remove</button>
									</div>
								))}
							</div>
						) : <div className="staff-empty">No registered staff members yet.</div>}
					</section>
				</div>
			)}
		</main>
	);
}
