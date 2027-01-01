import { and, eq, inArray } from 'drizzle-orm'
import type { getDb } from '~/lib/db/client'
import { refundEvents } from '~/lib/db/schema'
import { commissionAfterRefunds, isShippingOnlyRefund, toCents } from '~/lib/refunds'

async function refundSplit(db: ReturnType<typeof getDb>, orderIds: string[]) {
  const goods = new Map<string, number>()
  const shipping = new Map<string, number>()
  if (orderIds.length === 0) return { goods, shipping }
  const rows = await db
    .select({ orderId: refundEvents.orderId, amount: refundEvents.amount, reason: refundEvents.reason })
    .from(refundEvents)
    .where(and(eq(refundEvents.status, 'COMPLETED'), inArray(refundEvents.orderId, orderIds)))
  for (const r of rows) {
    if (!r.orderId) continue
    const into = isShippingOnlyRefund(r.reason) ? shipping : goods
    into.set(r.orderId, (into.get(r.orderId) ?? 0) + toCents(Number(r.amount ?? 0)) / 100)
  }
  return { goods, shipping }
}

/**
 * Completed refund total per order, in dollars, that counts against
 * commission. Shipping refunds are left out: commission is earned on the
 * item subtotal, so giving a customer their shipping back does not touch it.
 */
export async function completedRefundTotals(db: ReturnType<typeof getDb>, orderIds: string[]): Promise<Map<string, number>> {
  return (await refundSplit(db, orderIds)).goods
}

/** Completed shipping refunds per order, in dollars. Shown as a note; never reduces commission. */
export async function shippingRefundTotals(db: ReturnType<typeof getDb>, orderIds: string[]): Promise<Map<string, number>> {
  return (await refundSplit(db, orderIds)).shipping
}

/**
 * One order's commission after refunds (see commissionAfterRefunds).
 * refunded: nothing left to pay. partlyRefunded: reduced, but some is still earned.
 */
export function adjustCommission(o: { affiliateCommission: number | null; subtotal: number }, refundedAmount: number) {
  const original = Number(o.affiliateCommission ?? 0)
  const commission = commissionAfterRefunds(original, Number(o.subtotal ?? 0), refundedAmount)
  const hasRefund = refundedAmount > 0
  return {
    commission,
    originalCommission: original,
    refundedAmount,
    refunded: hasRefund && toCents(refundedAmount) >= toCents(Number(o.subtotal ?? 0)),
    partlyRefunded: hasRefund && commission > 0 && commission < original,
  }
}
