export const UNASSIGNED_ONE_TIME_TEMPLATE = "__unassigned_one_time__";
export const UNASSIGNED_ONE_TIME_SPEC = { templateId: UNASSIGNED_ONE_TIME_TEMPLATE, durationSeconds: 0, resolution: "", aspectRatio: "" } as const;

/** Only a paid, unused, owned and unexpired universal order can bind once. */
export function bindUniversalPassSql(relation: string) {
  return `update ${relation} set template_id=$3,duration_seconds=$4,resolution=$5,aspect_ratio=$6,updated_at=now()
    where id=$1 and anonymous_session_hash=$2 and template_id=$7
    and payment_status='paid' and entitlement_status='available'
    and upload_after_payment=true and delivery_mode='browser'
    and photo_storage_ref is null and current_generation_job_id is null
    and (entitlement_expires_at is null or entitlement_expires_at>now()) returning id`;
}

// Separate pending marker preserves already purchased unrestricted passes.
export const STANDARD_ONE_TIME_TEMPLATE = "__unassigned_one_time_720_min_v1__";
export const STANDARD_ONE_TIME_SPEC = { ...UNASSIGNED_ONE_TIME_SPEC, templateId: STANDARD_ONE_TIME_TEMPLATE } as const;
export function isUnassignedOneTime(templateId: string) {
  return templateId === UNASSIGNED_ONE_TIME_TEMPLATE || templateId === STANDARD_ONE_TIME_TEMPLATE;
}

/** Run in the same transaction as claim_uploaded_one_time_generation. */
export function selectUploadedPassSql(orders: string, jobs: string) {
  return `update ${orders} o
    set template_id=$4,duration_seconds=$5,aspect_ratio=$6,resolution='720P',updated_at=now()
    where o.id=$1 and o.anonymous_session_hash=$2 and o.owner_user_id is not distinct from $3
      and o.payment_status='paid' and o.entitlement_status='available'
      and o.upload_after_payment and o.delivery_mode='browser'
      and (o.entitlement_expires_at is null or o.entitlement_expires_at>now())
      and o.template_id=$7 and o.duration_seconds=$8 and o.aspect_ratio=$9
      and o.current_generation_job_id is not distinct from $10
      and (o.current_generation_job_id is null or exists (
        select 1 from ${jobs} j where j.id=o.current_generation_job_id
          and j.one_time_order_id=o.id and j.status='failed'
      ))
    returning o.id`;
}

/** Normalize unused owned passes before the existing atomic generation claim.
 * Never alter a reserved, completed, refunded or expired entitlement. */
export function normalizeOneTimeResolutionSql(relation: string) {
  return `update ${relation} set resolution='720P',updated_at=now()
    where id=$1 and anonymous_session_hash=$2 and payment_status='paid'
    and entitlement_status='available' and resolution <> '720P'
    and duration_seconds > 0
    and (entitlement_expires_at is null or entitlement_expires_at>now())`;
}
