"use client";

import { useEffect, useState } from "react";

type Account = { id: string; name: string; email: string; phone: string; service: string; createdAt: string };

export default function StaffClientsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerBusy, setCustomerBusy] = useState(false);
  const [customerError, setCustomerError] = useState("");

  useEffect(() => {
    fetch("/api/accounts")
      .then((response) => response.json())
      .then((data) => setAccounts(data.accounts ?? []))
      .finally(() => setLoading(false));
  }, []);

  const visibleAccounts = accounts.filter((account) =>
    `${account.name} ${account.email} ${account.phone} ${account.service}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">STAFF · CUSTOMERS</p>
          <h1>Customers</h1>
        </div>
        <button className="primary-button" onClick={() => { setCustomerError(""); setCustomerOpen(true); }}>＋ Add customer</button>
      </div>

      <section className="section-toolbar">
        <label className="client-search">
          <span>⌕</span>
          <input
            placeholder="Search customers"
            aria-label="Search customers"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </section>

      {loading ? (
        <section className="panel large-empty"><h2>Loading customers…</h2></section>
      ) : visibleAccounts.length === 0 ? (
        <section className="panel large-empty">
          <div className="empty-icon">◎</div>
          <h2>{search ? "No matching customers" : "No customers yet"}</h2>
          <p>{search ? "Try another name, email, phone number, or service." : "Customer accounts will appear here after registration."}</p>
        </section>
      ) : (
        <section className="customer-table-wrap">
          <table className="customer-table">
            <thead><tr><th>Customer</th><th>Phone</th><th>Service</th><th>Joined</th></tr></thead>
            <tbody>{visibleAccounts.map((account) => (
              <tr key={account.id}>
                <td><strong>{account.name}</strong><span>{account.email}</span></td>
                <td>{account.phone}</td>
                <td>{account.service}</td>
                <td>{new Date(account.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}</tbody>
          </table>
        </section>
      )}
      {customerOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCustomerOpen(false); }}>
          <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="customer-dialog-title">
            <div className="dialog-heading"><div><p>NEW CUSTOMER</p><h2 id="customer-dialog-title">Add a customer</h2></div><button className="dialog-close" onClick={() => setCustomerOpen(false)} aria-label="Close">×</button></div>
            <form onSubmit={async (event) => {
              event.preventDefault();
              setCustomerBusy(true);
              setCustomerError("");
              const form = new FormData(event.currentTarget);
              const response = await fetch("/api/staff/customers", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: form.get("name"), email: form.get("email"), phone: form.get("phone"), service: form.get("service") }),
              });
              const data = await response.json();
              setCustomerBusy(false);
              if (!response.ok) { setCustomerError(data.error ?? "Unable to add customer."); return; }
              setAccounts((current) => [data.account, ...current]);
              setCustomerOpen(false);
            }}>
              <label>Customer name<input name="name" required placeholder="Full name or company name" /></label>
              <label>Email address<input name="email" type="email" required placeholder="customer@example.com" /></label>
              <label>Phone number<input name="phone" type="tel" required placeholder="Include country code" /></label>
              <label>Service<select name="service" required defaultValue=""><option value="" disabled>Choose a service</option><option>A custom website</option><option>A landing page</option><option>A template purchase</option><option>A payment interface</option></select></label>
              {customerError && <p className="form-error" role="alert">{customerError}</p>}
              <div className="dialog-actions"><button type="button" className="secondary-button" onClick={() => setCustomerOpen(false)}>Cancel</button><button type="submit" className="primary-button" disabled={customerBusy}>{customerBusy ? "Adding…" : "Add customer"}</button></div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
