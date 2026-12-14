// Admission guard for dependency/provider configuration. A declared license is
// not proof of compliance: verify upstream artifacts and transitive dependencies.
const PERMISSIVE = new Set(['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','PostgreSQL','CC0-1.0','Unlicense']);
const COPYLEFT = new Set(['MPL-2.0','GPL-2.0-only','GPL-2.0-or-later','GPL-3.0-only','GPL-3.0-or-later','AGPL-3.0-only','AGPL-3.0-or-later','LGPL-2.1-only','LGPL-2.1-or-later','LGPL-3.0-only','LGPL-3.0-or-later']);
export function assessComponent(candidate) {
 if(!candidate||typeof candidate!=='object')return {allowed:false,reason:'missing_metadata'};
 if(candidate.costRequired!==false||candidate.paidFallback!==false||candidate.proprietaryService!==false)return {allowed:false,reason:'cost_or_proprietary_dependency'};
 if(!candidate.pinnedVersion||candidate.licenseVerified!==true||candidate.sbomReviewed!==true||candidate.securityReviewed!==true)return {allowed:false,reason:'review_required'};
 if(PERMISSIVE.has(candidate.license))return {allowed:true,reason:'permissive_reviewed'};
 if(COPYLEFT.has(candidate.license)&&candidate.complianceApproved===true)return {allowed:true,reason:'copyleft_compliance_reviewed'};
 return {allowed:false,reason:'license_or_compliance_review_required'};
}
