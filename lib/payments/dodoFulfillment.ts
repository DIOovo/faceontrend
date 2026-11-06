import { query, transaction } from "../database";
import { dodoLiveClient } from "./providers/dodoLive";
import { fulfillDodoEventUsing, type DodoEvent } from "./dodoFulfillmentCore";
export async function fulfillDodoEvent(event: DodoEvent, eventId: string) {
  await fulfillDodoEventUsing(event, eventId, {
    client: dodoLiveClient(),
    transaction: work => transaction(db => work((sql, values) => query(sql, values, db))),
  });
}
