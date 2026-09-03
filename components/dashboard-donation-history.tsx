"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DonationReceiptCard } from "@/components/donation-receipt-card";
import { FlashBanner } from "@/components/flash-banner";
import type { ActionFlashHandler } from "@/lib/action-flash";
import { pushActionFlash } from "@/lib/action-flash";
import { runBottomSheetEnter } from "@/lib/bottom-sheet";

type PaymentType = "CASH" | "BANK_TRANSFER" | "ABA" | "ACLEDA" | "WING" | "OTHER";

export type DashboardDonationItem = {
  id: number;
  amount: number;
  status: "PENDING" | "APPROVED";
  paymentType: PaymentType;
  accountNumber: string;
  proofImageUrl: string | null;
  note: string | null;
  createdAt: string;
};

type DashboardDonationHistoryProps = {
  donations: DashboardDonationItem[];
  userName: string;
  userEmail: string;
  embedded?: boolean;
  onActionFlash?: ActionFlashHandler;
};

type SheetState = { mode: "edit"; id: number } | { mode: "delete"; id: number } | null;

export function DashboardDonationHistory({
  donations,
  userName,
  userEmail,
  embedded = false,
  onActionFlash,
}: DashboardDonationHistoryProps) {
  const router = useRouter();
  const [sheet, setSheet] = useState<SheetState>(null);
  const [sheetEntered, setSheetEntered] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const flash = (variant: "success" | "error", text: string) => {
    pushActionFlash(onActionFlash, variant, text, setMessage, setError);
  };

  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState<PaymentType>("BANK_TRANSFER");
  const [accountNumber, setAccountNumber] = useState("");
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [note, setNote] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const pendingDonations = donations.filter((d) => d.status === "PENDING");
  const sheetOpen = sheet !== null;
  const sheetDonation =
    sheet !== null ? donations.find((d) => d.id === sheet.id) ?? null : null;

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetOpen]);

  const closeSheet = () => {
    if (busyId !== null) return;
    setSheetEntered(false);
    setSheet(null);
    setFormError("");
  };

  const startEdit = (d: DashboardDonationItem) => {
    setFormError("");
    setSheet({ mode: "edit", id: d.id });
    runBottomSheetEnter(setSheetEntered);
    setAmount(String(d.amount));
    setPaymentType(d.paymentType);
    setAccountNumber(d.accountNumber);
    setProofImageUrl(d.proofImageUrl ?? "");
    setNote(d.note ?? "");
  };

  const startDelete = (d: DashboardDonationItem) => {
    setFormError("");
    setSheet({ mode: "delete", id: d.id });
    runBottomSheetEnter(setSheetEntered);
  };

  const handleProofUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setFormError("");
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
      const errorText = data?.error ?? "Image upload failed.";
      setFormError(errorText);
      flash("error", errorText);
      return;
    }
    const data = await res.json();
    setProofImageUrl(data.url);
  };

  const saveEdit = async () => {
    if (sheet?.mode !== "edit") return;
    const editingId = sheet.id;
    setFormError("");
    if (!amount || !accountNumber.trim()) {
      const errorText = "Amount and account number are required.";
      setFormError(errorText);
      flash("error", errorText);
      return;
    }
    setBusyId(editingId);
    const res = await fetch(`/api/donations/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(amount),
        paymentType,
        accountNumber: accountNumber.trim(),
        proofImageUrl: proofImageUrl.trim() ? proofImageUrl.trim() : null,
        note: note.trim() ? note.trim() : null,
      }),
    });
    setBusyId(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const errorText = data?.error ?? "Could not update donation.";
      setFormError(errorText);
      flash("error", errorText);
      return;
    }
    setSheetEntered(false);
    setSheet(null);
    flash("success", "Donation updated.");
    router.refresh();
  };

  const confirmDelete = async () => {
    if (sheet?.mode !== "delete") return;
    const donationId = sheet.id;
    setFormError("");
    setBusyId(donationId);
    const res = await fetch(`/api/donations/${donationId}`, { method: "DELETE" });
    setBusyId(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const errorText = data?.error ?? "Could not delete donation.";
      setFormError(errorText);
      flash("error", errorText);
      return;
    }
    setSheetEntered(false);
    setSheet(null);
    flash("success", "Donation removed.");
    router.refresh();
  };

  const sheetTitleId =
    sheet?.mode === "delete" ? "delete-donation-sheet-title" : "edit-donation-sheet-title";

  return (
    <div className="space-y-4">
      {/* Header card */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 p-5 text-white shadow-lg shadow-emerald-600/15">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <span className="text-xl">📋</span>
          </div>
          <div>
            <h2 className="text-lg font-bold">Donation History</h2>
            <p className="mt-0.5 text-sm text-emerald-100">
              Approved donations and pending requests.
            </p>
          </div>
        </div>
      </div>

      {pendingDonations.length > 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-200 text-sm">⏳</span>
          <p className="text-sm font-medium text-amber-800">
            {pendingDonations.length} request{pendingDonations.length > 1 ? "s" : ""} waiting for approval
          </p>
        </div>
      ) : null}
      {!onActionFlash && (error || (formError && !sheetOpen)) ? (
        <FlashBanner
          variant="error"
          onDismiss={() => {
            setError("");
            setFormError("");
          }}
          className="rounded-xl"
        >
          {error || formError}
        </FlashBanner>
      ) : null}
      {!onActionFlash && message ? (
        <FlashBanner variant="success" onDismiss={() => setMessage("")} className="rounded-xl">
          {message}
        </FlashBanner>
      ) : null}

      {/* Donation cards list */}
      <div className="rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        {donations.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">📭</span>
            <p className="mt-3 text-sm font-medium text-slate-500">No donations yet</p>
            <p className="mt-1 text-xs text-slate-400">Your donation history will appear here</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {donations.map((donation) => (
              <li key={donation.id} className="p-4">
                <div className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm ${
                    donation.status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}>
                    {donation.status === "APPROVED" ? "✅" : "⏳"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-base font-bold text-slate-900">${donation.amount.toFixed(2)}</p>
                      <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase ${
                        donation.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}>
                        {donation.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {donation.paymentType} · {donation.accountNumber}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {new Date(donation.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                    {donation.note ? (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">{donation.note}</p>
                    ) : null}
                  </div>
                </div>
                {donation.status === "PENDING" ? (
                  <div className="mt-3 flex gap-2 pl-13">
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => startEdit(donation)}
                      className="flex-1 rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => startDelete(donation)}
                      className="flex-1 rounded-xl border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      {sheetOpen && sheet ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby={sheetTitleId}
        >
          <button
            type="button"
            className={`absolute inset-0 bg-slate-900/50 transition-opacity duration-300 ${
              sheetEntered ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeSheet}
            aria-label="Close panel"
          />
          <div
            className={`relative max-h-[min(90dvh,640px)] w-full overflow-y-auto rounded-t-[1.75rem] border border-slate-200 border-b-0 bg-white px-5 pb-8 pt-3 shadow-[0_-8px_40px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out ${
              sheetEntered ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-slate-200" />
            {sheet.mode === "edit" ? (
              <>
                <h3
                  id="edit-donation-sheet-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Edit donation request
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Update your pending request before an admin reviews it.
                </p>
                {formError ? (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {formError}
                  </p>
                ) : null}
                <div className="mt-4 grid gap-3 text-sm">
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Amount</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Payment</span>
                    <select
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value as PaymentType)}
                    >
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="CASH">Cash</option>
                      <option value="ABA">ABA</option>
                      <option value="ACLEDA">ACLEDA</option>
                      <option value="WING">WING</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Account number</span>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                    />
                  </label>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">
                      Proof image URL (optional)
                    </span>
                    <input
                      type="text"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2"
                      value={proofImageUrl}
                      onChange={(e) => setProofImageUrl(e.target.value)}
                    />
                  </label>
                  <div className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Upload proof</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProofUpload}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-emerald-800"
                    />
                    {uploadingImage ? (
                      <p className="text-xs text-slate-500">Uploading…</p>
                    ) : null}
                  </div>
                  <label className="grid gap-1">
                    <span className="text-xs font-medium text-slate-600">Note (optional)</span>
                    <textarea
                      className="min-h-[5rem] w-full rounded-xl border border-slate-300 px-3 py-2"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={saveEdit}
                      className="rounded-bl-xl rounded-tr-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {busyId !== null ? "Saving…" : "Save changes"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={closeSheet}
                      className="rounded-bl-xl rounded-tr-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h3
                  id="delete-donation-sheet-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Delete donation request?
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  This removes your pending request permanently. You can submit a new one anytime.
                </p>
                {sheetDonation ? (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                    <p>
                      <span className="font-medium text-slate-900">Amount:</span> $
                      {sheetDonation.amount.toFixed(2)}
                    </p>
                    <p className="mt-1">
                      <span className="font-medium text-slate-900">Payment:</span>{" "}
                      {sheetDonation.paymentType}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(sheetDonation.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                ) : null}
                {formError ? (
                  <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {formError}
                  </p>
                ) : null}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={confirmDelete}
                    className="rounded-bl-xl rounded-tr-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-600/20 hover:bg-red-700 disabled:opacity-50"
                  >
                    {busyId !== null ? "Deleting…" : "Delete request"}
                  </button>
                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={closeSheet}
                    className="rounded-bl-xl rounded-tr-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
