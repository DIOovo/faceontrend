import { guestAnalyticsId, reportPurchase } from "../analytics/pvuv";
import { query, transaction } from "../database";
import { dodoLiveClient } from "./providers/dodoLive";
import { fulfillDodoEventUsing, type DodoEvent } from "./dodoFulfillmentCore";
export async function fulfillDodoEvent(event: DodoEvent, eventId: string) {
  await fulfillDodoEventUsing(event, eventId, {
    client: dodoLiveClient(),
    onCommitted: async (order, payment, refund) => {
      const oneTime = payment.metadata.purchase_mode === "one_time";
      await reportPurchase({ orderId: String(order.id), userId: oneTime ? guestAnalyticsId(String(order.anonymous_session_hash)) : String(order.user_id), amountCents: payment.total_amount, currency: payment.currency, productKey: String(oneTime ? order.product_key : order.plan_id), purchaseMode: oneTime ? "one_time" : "credits", provider: "dodo" }, payment.metadata, refund);
    },
    transaction: work => transaction(db => work((sql, values) => query(sql, values, db))),
  });
}
