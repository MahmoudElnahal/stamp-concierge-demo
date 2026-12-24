const d = $('Demo Activity').first().json.lead;
if (!d || !d.ref) return [];
const kinds = { buy: 'Reserve a piece', visit: 'Appointment', source: 'Find a piece', sell: 'Sell a bag', callback: 'Call back' };
const now = $now.setZone('Asia/Dubai').toFormat('yyyy-MM-dd HH:mm');
const test = /(^|[^a-z])test([^a-z]|$)/i.test(String(d.name || ''));
const row = { reference: d.ref };
if (d.event === 'new') { row.timestamp = now; row.source = d.channel === 'Request form' ? 'Form' : 'Web Chat'; row.chat_id = d.sid || ''; row.test = test ? 'TEST' : ''; }
else row.last_change = now;
row.status = d.event === 'cancelled' ? 'Cancelled' : d.event === 'updated' ? 'Updated' : 'New';
const p = d.product || null;
const all = { request: kinds[d.kind] || d.kind, name: d.name, whatsapp: d.phone, email: d.email, piece: p ? p.name : d.item, price_on_site: p ? p.price : '', preferred_time: d.when, place: d.place, notes: d.notes };
for (const k in all) if (all[k]) row[k] = String(all[k]).slice(0, 1000);
return [{ json: row }];
