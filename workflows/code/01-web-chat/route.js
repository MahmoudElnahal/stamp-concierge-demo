const b = $('Chat API').first().json.body || {};
const v = String(b.v || '').slice(0, 40);
const sid = String(b.sid || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
let action = ['send', 'load', 'delete'].includes(b.action) ? b.action : 'load';
const rows = $input.all().map(i => i.json).filter(r => r.visitor);
const parse = r => { try { return JSON.parse(r.data); } catch (e) { return { messages: [] }; } };
const text = String(b.text || '').trim().slice(0, 800);
const item = /^P[0-9]{3}$/.test(String(b.item || '')) ? b.item : '';
const row = rows.find(r => r.sid === sid);
const session = row ? parse(row) : { messages: [] };
let error = '';
if (v.length < 20 || (action !== 'load' && !sid)) action = 'load';
if (action === 'send') {
  const st = $getWorkflowStaticData('global');
  const day = new Date().toISOString().slice(0, 10);
  if (st.day !== day) { st.day = day; st.n = 0; }
  st.n += 1;
  if (!text) error = 'Please type a message first.';
  else if (st.n > 500 || (session.messages || []).length > 120) error = 'This demo has reached its limit. Please start a new chat or try again later.';
}
const view = d => ({ messages: d.messages || [], pending: d.pending && d.pending.active ? d.pending.view : null, booking: (d.bookings || []).slice(-1)[0] || null, quick: [] });
const chats = rows.sort((a, c) => String(c.updatedAt).localeCompare(String(a.updatedAt))).slice(0, 20).map(r => Object.assign({ sid: r.sid, title: r.title }, view(parse(r))));
return [{ json: { action, v, sid, text, item, error, chats, session } }];
