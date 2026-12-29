import {can,canEdit} from '../public/policy.mjs';

async function members(request,env) {
  const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(!env.IDENTITY) return json({error:'尚未連接登入服務'},503);
  // Only accept identity from the trusted session service. Role comes from D1.
  const id=await env.IDENTITY.verifySession(request.headers.get('cookie')||'');
  if(typeof id!=='string'||!id) return json({error:'請先登入'},401);
  const db=env.TRAINING_DB;
  const actor=await db.prepare('SELECT id,role FROM mission_members WHERE id=?').bind(id).first();
  if(!actor||!can(actor,'members')) return json({error:'無人員管理權限'},403);
  if(request.method==='GET'){
    const rows=await db.prepare('SELECT id,name,role,mentor,revision FROM mission_members ORDER BY name').all();
    return json({actor,rows:rows.results});
  }
  if(request.method!=='PATCH') return json({},405);
  if(request.headers.get('Origin')!==new URL(request.url).origin ||
    request.headers.get('Content-Type')!=='application/json') return json({},403);
  const data=await request.json().catch(()=>null);
  if(typeof data?.id!=='string'||!Number.isSafeInteger(data.revision)||
    !(data.mentor===null||typeof data.mentor==='string')||
    (data.role!=='trainee'&&data.mentor!==null)) return json({error:'資料格式錯誤'},400);
  const target=await db.prepare('SELECT id,role FROM mission_members WHERE id=?').bind(data.id).first();
  if(!target||!canEdit(actor,target,data.role)) return json({error:'無法變更此身分'},403);
  const result=await db.prepare(`UPDATE mission_members SET role=?, mentor=?, revision=revision+1
    WHERE id=? AND revision=? AND role=?
    AND EXISTS(SELECT 1 FROM mission_members WHERE id=? AND role=?)
    AND (? IS NULL OR EXISTS(SELECT 1 FROM mission_members WHERE id=? AND role='staff'))
    AND (?='staff' OR NOT EXISTS(SELECT 1 FROM mission_members WHERE mentor=?))`)
    .bind(data.role,data.mentor,data.id,data.revision,target.role,id,actor.role,data.mentor,data.mentor,data.role,data.id).run();
  return result.meta.changes===1?json({ok:true}):json({error:'資料已變更或仍有帶教任務，請重新整理後確認。'},409);
}

export default {
  async fetch(request, env) {
    const reply = (status, state) => Response.json({state}, {
      status, headers: {'Cache-Control':'no-store'}
    });
    if (new URL(request.url).pathname === '/api/members') {
      try { return await members(request,env); }
      catch { return reply(503,'unavailable'); }
    }
    if (new URL(request.url).pathname !== '/health') return reply(404,'unknown');
    if (request.method !== 'GET') return reply(405,'unsupported');
    try {
      const row = await env.TRAINING_DB.prepare(
        "SELECT schema_version FROM mission_meta WHERE id=1 AND project='op-mission-control' AND environment='training'"
      ).first();
      if (row?.schema_version === 2) return reply(200,'ready');
    } catch {
      // Never expose database details to public callers.
    }
    return reply(503,'unavailable');
  }
};
