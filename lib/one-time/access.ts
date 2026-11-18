import "server-only";
import type { NextRequest } from "next/server";
import { getVerifiedAuthUser } from "../auth";
import { readOneTimeSession } from "./session";
import { getOneTimeOrder, attachBrowserOrders, listAccessibleOneTimeOrders } from "./store";
import { ownsOneTimeOrder } from "./ownership";
export async function oneTimeIdentity(req: NextRequest) {
  const sessionHash=readOneTimeSession(req);
  const user=await getVerifiedAuthUser().catch(()=>null);
  if(user && sessionHash) await attachBrowserOrders(user.id,sessionHash);
  return {sessionHash,userId:user?.id ?? null};
}
export async function accessibleOneTimeOrder(req: NextRequest,id:string) {
  const identity=await oneTimeIdentity(req);
  const order=await getOneTimeOrder(id);
  return order && ownsOneTimeOrder(order,identity.userId,identity.sessionHash) ? {order,sessionHash:order.sessionHash} : null;
}
export async function accessibleOneTimeOrders(req:NextRequest) {
  const identity=await oneTimeIdentity(req);
  return listAccessibleOneTimeOrders(identity.userId,identity.sessionHash);
}
