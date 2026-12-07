"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function StaffDashboard() {
  const [counts, setCounts] = useState({ projects: 0, accounts: 0, inquiries: 0 });
  const [recent, setRecent] = useState<Array<{ id: string; name: string; detail: string; createdAt: string }>>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((response) => response.json()),
      fetch("/api/accounts").then((response) => response.json()),
      fetch("/api/inquiries").then((response) => response.json()),
    ]).then(([projectData, accountData, inquiryData]) => {
      const projects = projectData.projects ?? [];
      const accounts = accountData.accounts ?? [];
      const inquiries = inquiryData.inquiries ?? [];
      setCounts({ projects: projects.length, accounts: accounts.length, inquiries: inquiries.length });

      setRecent([
        ...projects.slice(0, 3).map((item: { id: string; name: string; type: string; createdAt: string }) => ({
          id: item.id,
          name: item.name,
          detail: item.type,
          createdAt: item.createdAt,
        })),
        ...inquiries.slice(0, 3).map((item: { id: string; name: string; service: string; createdAt: string }) => ({
          id: item.id,
          name: item.name,
          detail: item.service,
          createdAt: item.createdAt,
        })),
      ].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 5));
    });
  }, []);

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">STAFF WORKSPACE</p><h1>ZoabyFix overview</h1></div></div>
      <section className="stats-grid">
        <article className="stat-card"><div className="stat-icon blue">▧</div><div className="stat-copy"><span>Active projects</span><strong>{counts.projects}</strong></div><span className="stat-note">Stored in Turso</span></article>
        <article className="stat-card"><div className="stat-icon green">◉</div><div className="stat-copy"><span>Inquiries</span><strong>{counts.inquiries}</strong></div><span className="stat-note">Customer requests</span></article>
        <article className="stat-card"><div className="stat-icon purple">◎</div><div className="stat-copy"><span>Customers</span><strong>{counts.accounts}</strong></div><span className="stat-note">Registered accounts</span></article>
      </section>
      <section className="main-grid">
        <article className="panel start-panel">
          <div className="panel-heading"><div><p>Workspace</p><h2>Manage ZoabyFix</h2></div></div>
          <div className="start-options">
            <Link href="/dashboard/projects"><div className="option-icon blue">▧</div><div><strong>Web projects</strong><span>Review and manage projects</span></div><span>→</span></Link>
            <Link href="/dashboard/clients"><div className="option-icon purple">◎</div><div><strong>Customers</strong><span>View registered accounts</span></div><span>→</span></Link>
            <Link href="/inquiries"><div className="option-icon green">◉</div><div><strong>Inquiries</strong><span>Review project requests</span></div><span>→</span></Link>
          </div>
        </article>
        <article className="panel activity-panel">
          <div className="panel-heading compact"><p>Recent activity</p></div>
          {recent.length ? (
            <div className="activity-list">
              {recent.map((item) => <div className="activity-row" key={item.id}><div><strong>{item.name}</strong><span>{item.detail}</span></div></div>)}
            </div>
          ) : (
            <div className="empty-state"><div className="empty-icon">□</div><strong>No recent activity</strong><span>Project and customer updates will appear here.</span></div>
          )}
        </article>
      </section>
    </>
  );
}
