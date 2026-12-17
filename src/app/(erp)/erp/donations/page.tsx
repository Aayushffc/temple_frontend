"use client";

import { useState } from "react";
import { Download, FileText, HeartHandshake, Plus } from "lucide-react";
import { useTenant } from "@/features/tenants/tenant-context";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { exportToCsv, formatCurrency, formatDate } from "@/lib/utils";
import type { DonationRecord } from "@/types";

export default function DonationsPage() {
  const { activeTenant, donations, addDonation } = useTenant();
  const [receipt, setReceipt] = useState<DonationRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [donorName, setDonorName] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [campaign, setCampaign] =
    useState<DonationRecord["campaign"]>("Danpatra / e-Hundi");
  const [amount, setAmount] = useState(5100);
  const [paymentMode, setPaymentMode] =
    useState<DonationRecord["paymentMode"]>("UPI");

  const totalCollected = donations.reduce((acc, d) => acc + d.amount, 0);

  function handleRecord(e: React.FormEvent) {
    e.preventDefault();
    if (!donorName.trim()) return;
    const rec: DonationRecord = {
      id: `don_${Date.now()}`,
      tenantId: activeTenant.id,
      receiptNo: `80G-26-${Math.floor(10000 + Math.random() * 89999)}`,
      donorName: donorName.trim(),
      phone: phone.trim() || "+91 98000 00000",
      pan: pan.trim() || undefined,
      campaign,
      amount,
      paymentMode,
      date: "2026-12-17",
      is80GEligible: Boolean(pan.trim()) || amount >= 2000,
      status: "verified",
    };
    addDonation(rec);
    setCreateOpen(false);
    setDonorName("");
    setPhone("");
    setPan("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-950">
            Donations &amp; e-Hundi Ledger
          </h2>
          <p className="text-sm text-stone-600">
            100% of temple collections settle directly to{" "}
            <span className="font-semibold text-stone-900">
              {activeTenant.shortName}
            </span>{" "}
            (0% platform fee).
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              exportToCsv(
                `${activeTenant.slug}-donations.csv`,
                donations.map((d) => ({
                  Receipt: d.receiptNo,
                  Donor: d.donorName,
                  Campaign: d.campaign,
                  Amount: d.amount,
                  Mode: d.paymentMode,
                  Date: d.date,
                  Status: d.status,
                })),
              )
            }
          >
            <Download className="h-4 w-4" />
            Export Ledger
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Record Donation
          </Button>
        </div>
      </div>

      {/* Campaign Summary Banner */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Ledger Total
          </p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">
            {formatCurrency(totalCollected)}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {donations.length} verified &amp; pending receipts
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            80G Eligible Receipts
          </p>
          <p className="mt-2 text-2xl font-extrabold text-stone-900">
            {donations.filter((d) => d.is80GEligible).length}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Numbered tax-exempt acknowledgements
          </p>
        </Card>
        <Card className="p-5 bg-emerald-50/60 border-emerald-200">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <HeartHandshake className="h-4 w-4" />
            Platform Commission
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-900">₹0 (0%)</p>
          <p className="mt-1 text-xs text-emerald-700">
            Separate from SaaS subscription billing
          </p>
        </Card>
      </div>

      {/* Ledger Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#efe9e0] bg-[#fcfaf7] text-xs uppercase tracking-wider text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Receipt No</th>
                <th className="px-5 py-3.5">Donor</th>
                <th className="px-5 py-3.5">Campaign / Fund</th>
                <th className="px-5 py-3.5">Mode &amp; Date</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {donations.map((d) => (
                <tr key={d.id} className="hover:bg-stone-50/70">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-stone-700">
                    {d.receiptNo}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-stone-900">
                      {d.donorName}
                    </p>
                    <p className="text-xs text-stone-500">
                      {d.phone} {d.pan ? `• PAN: ${d.pan}` : ""}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant="saffron">{d.campaign}</Badge>
                  </td>
                  <td className="px-5 py-4 text-xs text-stone-600">
                    {d.paymentMode} • {formatDate(d.date)}
                  </td>
                  <td className="px-5 py-4 font-bold text-emerald-700">
                    {formatCurrency(d.amount)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setReceipt(d)}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      80G Receipt
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* 80G Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Official Donation Receipt"
        subtitle={activeTenant.name}
      >
        {receipt ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#e7e0d6] bg-[#fcfaf7] p-5 space-y-2 text-sm">
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <span className="font-mono text-xs font-bold text-stone-500">
                  {receipt.receiptNo}
                </span>
                <Badge variant="success">{receipt.status}</Badge>
              </div>
              <p className="pt-2">
                <span className="text-stone-500">Received with gratitude from:</span>{" "}
                <strong className="text-stone-900">{receipt.donorName}</strong>
              </p>
              <p>
                <span className="text-stone-500">Purpose / Campaign:</span>{" "}
                <strong className="text-stone-900">{receipt.campaign}</strong>
              </p>
              <p>
                <span className="text-stone-500">Amount:</span>{" "}
                <strong className="text-lg text-emerald-700">
                  {formatCurrency(receipt.amount)}
                </strong>
              </p>
              <p className="text-xs text-stone-500">
                Mode: {receipt.paymentMode} • Date: {formatDate(receipt.date)}
                {receipt.is80GEligible
                  ? " • Eligible u/s 80G of Income Tax Act"
                  : ""}
              </p>
            </div>
            <Button className="w-full" onClick={() => setReceipt(null)}>
              Close Preview
            </Button>
          </div>
        ) : null}
      </Modal>

      {/* Record Donation Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Record Manual / Counter Donation"
        subtitle={`Trust: ${activeTenant.shortName}`}
      >
        <form onSubmit={handleRecord} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Donor Name *
              </label>
              <input
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g. Shri Mahendra Jain"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Phone
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98290 00000"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Donation Campaign
              </label>
              <select
                value={campaign}
                onChange={(e) =>
                  setCampaign(e.target.value as DonationRecord["campaign"])
                }
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              >
                <option value="Danpatra / e-Hundi">Danpatra / e-Hundi</option>
                <option value="Jivdaya Fund">Jivdaya Fund</option>
                <option value="Aahar Dan / Annadanam">
                  Aahar Dan / Annadanam
                </option>
                <option value="Nirman Karya">Nirman Karya</option>
                <option value="Shreefal Samarpan">Shreefal Samarpan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Amount (₹) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Payment Mode
              </label>
              <select
                value={paymentMode}
                onChange={(e) =>
                  setPaymentMode(
                    e.target.value as DonationRecord["paymentMode"],
                  )
                }
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm"
              >
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Cheque">Cheque</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                PAN (for 80G)
              </label>
              <input
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 text-sm font-mono uppercase"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Generate Receipt</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
