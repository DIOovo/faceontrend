"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ACCOUNT_STATE_EVENT } from "./accountEvents";
export type PassRecord = {
  orderId: string;
  createdAt: string;
  paymentStatus: string;
  entitlementStatus: string;
  workflowStatus: string;
  templateId: string;
  available: boolean;
  deliveryMode: "browser" | "email";
  uploadAfterPayment: boolean;
};
export const PASS_EVENT="faceontrend:passes-changed";
export function refreshOneTimePasses(){window.dispatchEvent(new Event(PASS_EVENT));}
export function useOneTimePasses(){
 const pathname=usePathname();
 const [wallet,setWallet]=useState<{orders:PassRecord[];availableCount:number;loading:boolean;error:boolean;signedIn:boolean}>({orders:[],availableCount:0,loading:true,error:false,signedIn:false});
 useEffect(()=>{let alive=true,sequence=0;let controller:AbortController|undefined;
 const refresh=async()=>{const current=++sequence;controller?.abort();controller=new AbortController();try{const r=await fetch('/api/one-time/orders?summary=1',{cache:'no-store',signal:controller.signal});if(!r.ok)throw Error();const data=await r.json();if(alive&&current===sequence)setWallet({orders:data.orders,availableCount:data.availableCount,loading:false,error:false,signedIn:Boolean(data.signedIn)});}catch{if(alive&&current===sequence)setWallet(v=>({...v,loading:false,error:true}));}};
 const account=()=>{setWallet({orders:[],availableCount:0,loading:true,error:false,signedIn:false});void refresh();};
 const visible=()=>{if(document.visibilityState==='visible')void refresh();};
 void refresh();const timer=setInterval(refresh,15000);window.addEventListener('focus',refresh);window.addEventListener(PASS_EVENT,refresh);window.addEventListener(ACCOUNT_STATE_EVENT,account);document.addEventListener('visibilitychange',visible);
 return()=>{alive=false;controller?.abort();clearInterval(timer);window.removeEventListener('focus',refresh);window.removeEventListener(PASS_EVENT,refresh);window.removeEventListener(ACCOUNT_STATE_EVENT,account);document.removeEventListener('visibilitychange',visible);};
 },[pathname]);return wallet;
}
