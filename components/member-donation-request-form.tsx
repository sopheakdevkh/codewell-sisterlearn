"use client";

import { useState } from "react";
import { FlashBanner } from "@/components/flash-banner";
import type { ActionFlashHandler } from "@/lib/action-flash";
import { pushActionFlash } from "@/lib/action-flash";

type PaymentType = "CASH" | "BANK_TRANSFER" | "ABA" | "ACLEDA" | "WING" | "OTHER";

const PAYMENT_OPTIONS: { value: PaymentType; label: string; emoji: string }[] = [
  { value: "BANK_TRANSFER", label: "Bank Transfer", emoji: "🏦" },
  { value: "ABA", label: "ABA", emoji: "💳" },
  { value: "ACLEDA", label: "ACLEDA", emoji: "💳" },
  { value: "WING", label: "WING", emoji: "📱" },
  { value: "CASH", label: "Cash", emoji: "💵" },
  { value: "OTHER", label: "Other", emoji: "📋" },
];

export function MemberDonationRequestForm({
  embedded = false,
  onActionFlash,
}: {
  embedded?: boolean;
  onActionFlash?: ActionFlashHandler;
}) {
  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("BANK_TRANSFER");
  const [accountNumber, setAccountNumber] = useState("");
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [note, setNote] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const flash = (variant: "success" | "error", text: string) => {
    pushActionFlash(onActionFlash, variant, text, setMessage, setError);
  };

  const handleProofUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    setUploadingImage(true);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    setUploadingImage(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      flash("error", data?.error ?? "Image upload failed.");
      return;
    }

    const data = await res.json();
    setProofImageUrl(data.url);
    flash("success", "Proof image uploaded.");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!amount || !accountNumber.trim()) {
      flash("error", "Please fill amount and account number.");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/donations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(amount),
        paymentType,
        accountNumber: accountNumber.trim(),
        proofImageUrl: proofImageUrl.trim() ? proofImageUrl.trim() : null,
        note: note.trim() ? note.trim() : null,
      }),
    });
    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      flash("error", data?.error ?? "Could not submit donation request.");
      return;
    }

    setAmount("");
    setPaymentType("BANK_TRANSFER");
    setAccountNumber("");
    setProofImageUrl("");
    setNote("");
    flash("success", "Donation request sent. Waiting for admin approval.");
    window.location.reload();
  };

  const rootClass = embedded ? "" : "mx-auto w-full max-w-7xl px-6 pb-6";

  return (
    <section className={rootClass}>
      <div className="space-y-4">
        {/* Header card */}
        <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-600/15">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
              <span className="text-xl">💝</span>
            </div>
            <div>
              <h2 className="text-lg font-bold">Add Donation</h2>
              <p className="mt-0.5 text-sm text-emerald-100">
                Submit your donation and admin will approve it.
              </p>
            </div>
          </div>
        </div>

        {!onActionFlash && message ? (
          <FlashBanner variant="success" onDismiss={() => setMessage("")} className="rounded-xl">
            {message}
          </FlashBanner>
        ) : null}
        {!onActionFlash && error ? (
          <FlashBanner variant="error" onDismiss={() => setError("")} className="rounded-xl">
            {error}
          </FlashBanner>
        ) : null}

        {/* QR Card */}
        <div className="rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-sm">📷</span>
            <div>
              <p className="text-sm font-bold text-slate-800">Scan & Pay</p>
              <p className="text-[11px] text-slate-500">Scan the QR code then upload receipt</p>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/qrcode.jpg"
            alt="Payment QR code"
            className="mx-auto h-40 w-32 rounded-xl border border-slate-100 bg-white object-cover p-1"
          />
        </div>

        {/* Form Card */}
        <form className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
          {/* Amount */}
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Amount
            </span>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-emerald-600">$</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3.5 pl-10 pr-4 text-lg font-semibold text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </label>

          {/* Payment type chips */}
          <div className="mt-5">
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Payment Method
            </span>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPaymentType(opt.value)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    paymentType === opt.value
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}
                >
                  <span className="text-sm">{opt.emoji}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Account number */}
          <label className="mt-5 block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Account Number
            </span>
            <input
              type="text"
              placeholder="Enter your account number"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>

          {/* Proof upload */}
          <div className="mt-5">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Proof of Payment
            </span>
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 transition hover:border-emerald-400 hover:bg-emerald-50/30">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
                </svg>
              </span>
              <span className="text-sm font-medium text-slate-600">
                {uploadingImage ? "Uploading…" : proofImageUrl ? "✓ Image uploaded" : "Upload receipt image"}
              </span>
              <span className="text-[11px] text-slate-400">JPEG, PNG up to 5MB</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleProofUpload}
                className="hidden"
              />
            </label>
            {proofImageUrl && !uploadingImage ? (
              <input
                type="text"
                value={proofImageUrl}
                onChange={(e) => setProofImageUrl(e.target.value)}
                placeholder="Or paste image URL"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-xs text-slate-600 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            ) : null}
          </div>

          {/* Note */}
          <label className="mt-5 block">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">
              Note <span className="font-normal normal-case text-slate-400">(optional)</span>
            </span>
            <textarea
              placeholder="Add a message or note…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-20 w-full resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit for Approval"}
          </button>
        </form>
      </div>
    </section>
  );
}
