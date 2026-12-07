"use client";

import { useEffect, useState } from "react";

type Inquiry = { id: string; name: string; email: string; service: string; details: string; status: string; createdAt: string };

export default function StaffInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/inquiries")
      .then((response) => response.json())
      .then((data) => setInquiries(data.inquiries ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">STAFF · INQUIRIES</p><h1>Project inquiries</h1></div></div>
      {loading ? (
        <div className="panel large-empty"><h2>Loading inquiries…</h2></div>
      ) : inquiries.length ? (
        <section className="customer-table-wrap">
          <table className="customer-table inquiry-table"><thead><tr><th>Customer</th><th>Service</th><th>Details</th><th>Status</th></tr></thead>
            <tbody>{inquiries.map((inquiry) => (
              <tr key={inquiry.id}><td><strong>{inquiry.name}</strong><span>{inquiry.email}</span></td><td>{inquiry.service}</td><td>{inquiry.details}</td><td><span className="status-chip planning">{inquiry.status}</span></td></tr>
            ))}</tbody>
          </table>
        </section>
      ) : (
        <section className="panel large-empty"><div className="empty-icon">◉</div><h2>No inquiries yet</h2><p>New project requests will appear here.</p></section>
      )}
    </>
  );
}
