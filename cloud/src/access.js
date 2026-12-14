const INTERNAL = new Set(['founder','developer','engineer']);
export function entitlement(member,now=Math.floor(Date.now()/1000)) {
 if(!member) return {allowed:false,reason:'registration_required'};
 if(member.internal_active===1 && INTERNAL.has(member.internal_role)) return {allowed:true,reason:'internal',role:'owner'};
 if(member.subscription_status==='active' && Number.isSafeInteger(member.paid_through) && member.paid_through>now) return {allowed:true,reason:'subscription',role:member.role};
 return {allowed:false,reason:'subscription_required'};
}
export async function registrationId(email) {
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('crm-registration-v1:'+email));
 return 'reg_'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
export function validIdentity(email) {return typeof email==='string'&&email.length<=254&&/^[^\s@]+@[^\s@]+$/.test(email);}
