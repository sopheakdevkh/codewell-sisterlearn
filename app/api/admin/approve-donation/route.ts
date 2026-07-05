import { getTokenFromCookieHeader, verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendDonationApprovedNotification } from "@/lib/system-notifications";

export async function POST(req: Request) {
  const token = getTokenFromCookieHeader(req.headers.get("cookie"));

  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let adminId: number;
  try {
    const payload = verifyToken(token);
    if (payload.role !== "ADMIN") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    adminId = payload.id;
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { donationId } = await req.json();
  if (typeof donationId !== "number") {
    return Response.json({ error: "donationId is required" }, { status: 400 });
  }

  const donation = await prisma.donation.findUnique({
    where: { id: donationId },
    select: { id: true, userId: true, amount: true, status: true },
  });

  if (!donation) {
    return Response.json({ error: "Donation not found" }, { status: 404 });
  }

  const wasPending = donation.status === "PENDING";

  await prisma.donation.update({
    where: { id: donationId },
    data: { status: "APPROVED" },
  });

  if (wasPending) {
    try {
      await sendDonationApprovedNotification(donation.userId, adminId, donation.amount);
    } catch {
      // approval succeeds even if notification insert fails
    }
  }

  return Response.json({ success: true });
}
