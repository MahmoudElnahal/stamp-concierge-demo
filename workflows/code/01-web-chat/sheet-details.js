const p = $('Check and Finish').first().json, r = $('Route').first().json;
let d = {}; try { d = JSON.parse(p.data); } catch (e) {}
return [{ json: { lead: p.email ? Object.assign({}, p.email, { sid: p.sid }) : null, log: { visitor: p.visitor, sid: p.sid, name: (d.lead || {}).name || '', lang: d.lang || '', said: r.text, reply: p.answer.reply, pieces: (p.answer.cards || []).map(c => c.name).join('; '), ref: p.email ? p.email.ref : '' } } }];
