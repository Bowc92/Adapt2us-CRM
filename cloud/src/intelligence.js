// Source-backed organization facts only; no contact discovery or sending.
export function companyProfile(input) {
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid profile');
 const result={};
 const limits={industry:150,description:2000,products_services:1000,headquarters:200};
 const allowed=new Set([...Object.keys(limits),'source_url','observed_at']);
 if(Object.keys(input).some(k=>!allowed.has(k)))throw Error('Unknown profile field');
 for(const [key,max] of Object.entries(limits)){
  const value=input[key]??'';
  if(typeof value!=='string'||value.length>max)throw Error('Invalid '+key);
  // Organization facts should not contain individual contact addresses.
  if(/[^\s@]+@[^\s@]+\.[^\s@]+/.test(value))throw Error('Contact data is not accepted in company profiles');
  result[key]=value.trim();
 }
 if(!result.description&&!result.industry&&!result.products_services&&!result.headquarters)throw Error('At least one business fact required');
 if(typeof input.source_url!=='string'||input.source_url.length>1000)throw Error('Source URL required');
 const u=new URL(input.source_url);
 if(!['https:','http:'].includes(u.protocol)||u.username||u.password||!u.hostname||u.search||u.hash)throw Error('Use a plain public source URL');
 result.source_url=u.href;
 if(typeof input.observed_at!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.observed_at))throw Error('Observation date required');
 const time=Date.parse(input.observed_at+'T00:00:00Z');
 if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==input.observed_at||time>Date.now())throw Error('Invalid observation date');
 result.observed_at=input.observed_at;
 return result;
}
export function correspondenceDisposition({kind,authorized,sourceApproved}={}){
 if(!authorized||!sourceApproved)return {status:'blocked',automaticSend:false};
 if(kind==='opt_out'||kind==='complaint')return {status:'suppress_and_review',automaticSend:false};
 if(kind==='inbound_question'||kind==='existing_customer')return {status:'draft_for_review',automaticSend:false};
 return {status:'manual_review',automaticSend:false};
}
