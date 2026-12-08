"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function StaffLoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <main className="staff-login-page">
      <section className="staff-login-card">
        <aside className="staff-login-aside">
          <div className="brand">
            <div className="brand-mark">
              <Image
                src="/logo.png"
                alt=""
                width={36}
                height={36}
                priority
              />
            </div>
            <span>ZoabyFix</span>
          </div>
          <div>
            <p className="staff-login-kicker">PRIVATE WORKSPACE</p>
            <h2>
              Run the business.
              <br />
              Stay in control.
            </h2>
            <p>
              Projects, customers, inquiries, and templates in one secure staff
              portal.
            </p>
          </div>
        </aside>
        <div className="staff-login-form-panel">
          {resetOpen ? (
            <>
              <p className="eyebrow">ONE-TIME PASSWORD</p>
              <h1>Create your password</h1>
              <p className="staff-login-lede">
                Enter the temporary password, then choose a new password.
              </p>
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  setBusy(true);
                  setError("");
                  const form = new FormData(event.currentTarget);
                  const response = await fetch("/api/staff/reset-password", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      currentPassword: form.get("currentPassword"),
                      newPassword: form.get("newPassword"),
                      confirmPassword: form.get("confirmPassword"),
                    }),
                  });
                  const data = await response.json();
                  setBusy(false);
                  if (!response.ok) {
                    setError(data.error ?? "Unable to reset password.");
                    return;
                  }
                  router.replace("/dashboard");
                  router.refresh();
                }}
              >
                <label>
                  Temporary password
                  <input
                    name="currentPassword"
                    type="password"
                    required
                    placeholder="staff@zoabyfix"
                  />
                </label>
                <label>
                  New password
                  <input
                    name="newPassword"
                    type="password"
                    minLength={8}
                    required
                    placeholder="At least 8 characters"
                  />
                </label>
                <label>
                  Confirm new password
                  <input
                    name="confirmPassword"
                    type="password"
                    minLength={8}
                    required
                    placeholder="Repeat your new password"
                  />
                </label>
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="primary-button"
                  disabled={busy}
                >
                  {busy ? "Saving…" : "Set password and continue"}
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="eyebrow">STAFF ACCESS</p>
              <h1>Welcome back</h1>
              <p className="staff-login-lede">
                Sign in with your ZoabyFix staff account.
              </p>
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  setBusy(true);
                  setError("");
                  const form = new FormData(event.currentTarget);
                  const response = await fetch("/api/staff/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      email: form.get("email"),
                      password: form.get("password"),
                    }),
                  });
                  const data = await response.json();
                  setBusy(false);
                  if (!response.ok) {
                    setError(data.error ?? "Unable to sign in.");
                    return;
                  }
                  if (data.requiresPasswordReset) {
                    setResetOpen(true);
                    return;
                  }
                  router.replace("/dashboard");
                  router.refresh();
                }}
              >
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="Staff email"
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    required
                    placeholder="Staff password"
                  />
                </label>
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="primary-button"
                  disabled={busy}
                >
                  {busy ? "Signing in…" : "Sign in to staff portal"}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
