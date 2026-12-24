const d = $('Demo Activity').first().json.log;
if (!d || !d.said) return [];
const langs = { en: 'English', fr: 'French', ar: 'Arabic' };
const test = /(^|[^a-z])test([^a-z]|$)/i.test(String(d.name || '')) || String(d.visitor || '').startsWith('testvisitor');
return [{ json: { timestamp: $now.setZone('Asia/Dubai').toFormat('yyyy-MM-dd HH:mm'), chat_id: d.sid || '', name: d.name || '', language: langs[d.lang] || d.lang || '', customer_message: String(d.said).slice(0, 2000), assistant_reply: String(d.reply || '').slice(0, 4000), pieces_shown: d.pieces || '', reference: d.ref || '', test: test ? 'TEST' : '' } }];
