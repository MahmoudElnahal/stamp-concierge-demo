const r = $('Route').first().json, s = r.session, q = $('Search Sheet').first().json, lang = q.lang;
let o = {};
try { o = JSON.parse($input.first().json.choices[0].message.content); } catch (e) { o = {}; }
const pick = (en, fr, ar) => lang === 'fr' ? fr : lang === 'ar' ? ar : en;
let reply = String(o.reply || '').replace(/https?:[^ ]+/g, '').replace(/[*_#]+/g, '').trim();
// Every price in the reply must exist in the sheet rows or in the customer's own words
const plain = t => String(t).replace(/[\u0660-\u0669]/g, c => c.charCodeAt(0) - 1632);
const nums = t => (plain(t).match(/[0-9][0-9.,\u00a0\u202f ]*[0-9]/g) || []).map(x => Number(x.replace(/[.,][0-9]{2}$/, '').replace(/[^0-9]/g, ''))).filter(n => n >= 2100);
const okNums = new Set();
q.give.forEach(p => {
  [p.price_aed, p.was_price_aed].forEach(v => { if (Number(v)) { okNums.add(Math.round(Number(v))); okNums.add(Math.floor(Number(v))); } });
  nums(p.name + ' ; ' + p.details).forEach(n => okNums.add(n));
});
q.live.forEach(v => { okNums.add(Math.round(v)); okNums.add(Math.floor(v)); });
const theirs = plain((s.messages || []).filter(m => m.r === 'u').map(m => m.t).join(' ; ') + ' ; ' + r.text);
nums(theirs).forEach(n => okNums.add(n));
(theirs.match(/[0-9]+([.][0-9]+)? ?(k|m|mille|thousand|million|ألف|الف|مليون)/gi) || []).forEach(x => okNums.add(Math.round(parseFloat(x) * (/m(?!ille)|million|مليون/i.test(x) ? 1e6 : 1e3))));
[(q.u || {}).max_price, (q.u || {}).min_price].forEach(v => { if (Number(v)) okNums.add(Math.round(Number(v))); });
const bad = nums(reply).filter(n => !okNums.has(n) && String(n).length < 8);
if (bad.length) {
  reply = reply.split(/(?<=[.!?\u061f])[ ]+/).filter(x => !nums(x).some(n => bad.includes(n))).join(' ');
  if (reply.length < 40) reply = pick('Here is what I can see in the current list. The prices are on the cards, and the team confirms them before any decision.', 'Voici ce que je vois dans la liste actuelle. Les prix figurent sur les fiches, et l\'équipe les confirme avant toute décision.', 'هذه القطع الموجودة في القائمة الحالية. الأسعار مكتوبة على البطاقات، والفريق يؤكدها قبل أي قرار.');
}
let show = (Array.isArray(o.show) ? o.show : []).filter((id, i, a) => a.indexOf(id) === i).map(id => q.give.find(p => p.id === id)).filter(Boolean).slice(0, 3);
let quick = (Array.isArray(o.quick) ? o.quick : []).map(x => String(x).slice(0, 44)).filter(x => !/[?\u061f]/.test(x)).map(x => x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 3);
if (q.lead.kind && show.every(p => (s.shown || []).includes(p.id))) show = [];
const b = q.booking, who = q.evLead.name || '';
if (q.event === 'new' || q.event === 'updated') {
  reply = q.event === 'new'
    ? pick('Thank you ' + who + '. Your request ' + b.ref + ' is registered. A person confirms availability, price and time with you before anything is paid.', 'Merci ' + who + '. Votre demande ' + b.ref + ' est enregistrée. Une personne vous confirme la disponibilité, le prix et l\'horaire avant tout paiement.', 'شكراً ' + who + '. تم تسجيل طلبك برقم ' + b.ref + '. سيؤكد معك أحد أفراد الفريق التوفر والسعر والموعد قبل أي دفع.')
    : pick('Done, request ' + b.ref + ' is updated. A person confirms it with you before anything is paid.', 'C\'est fait, la demande ' + b.ref + ' est mise à jour. Une personne vous la confirme avant tout paiement.', 'تم تحديث الطلب ' + b.ref + '. سيؤكده معك أحد أفراد الفريق قبل أي دفع.');
  show = []; quick = pick(['Show me something similar', 'Tell me about delivery'], ['Montrez-moi des pièces similaires', 'Parlez-moi de la livraison'], ['أرني قطعاً مشابهة', 'أخبرني عن التوصيل']);
} else if (q.event === 'cancelled') {
  reply = pick('Request ' + b.ref + ' is cancelled. I am here if you would like to look at something else.', 'La demande ' + b.ref + ' est annulée. Je reste à votre disposition.', 'تم إلغاء الطلب ' + b.ref + '. أنا هنا إذا أحببت رؤية قطعة أخرى.');
  show = []; quick = [];
} else if (q.pending && q.pending.active) {
  if (!reply || reply.length > 260) reply = pick('Please check the summary below and press Confirm.', 'Merci de vérifier le récapitulatif ci-dessous puis d\'appuyer sur Confirmer.', 'راجع الملخص بالأسفل ثم اضغط تأكيد.');
  show = []; quick = [];
}
if (!reply) reply = pick('Sorry, something went wrong on my side. Could you send that again?', 'Désolée, un souci technique de mon côté. Pouvez-vous renvoyer votre message ?', 'عذراً، حدث خلل بسيط. هل يمكنك إعادة إرسال رسالتك؟');
const money = v => Number(v) > 0 ? 'AED ' + Math.round(Number(v)).toLocaleString('en-US') : '';
const cards = show.map(p => ({ id: p.id, name: p.name, price: money(p.price_aed), was: money(p.was_price_aed), sold: p.status === 'Sold', image: p.image, link: p.link }));
const messages = (s.messages || []).concat([{ r: 'u', t: r.text }, cards.length ? { r: 'a', t: reply, cards } : { r: 'a', t: reply }]);
const pending = q.pending;
const shown = show.length ? show.map(p => p.id) : (s.shown || []);
const last = q.bookings.slice(-1)[0] || null;
const firstSaid = (messages.find(m => m.r === 'u') || {}).t || 'Chat';
const title = (last ? last.ref + ' ' + (last.item || last.kind) : firstSaid).slice(0, 44);
const data = JSON.stringify({ messages, lead: q.lead, pending, bookings: q.bookings, shown, lang, created: s.created || new Date().toISOString() });
const email = q.event ? { event: q.event, ref: b.ref, kind: b.kind, item: q.evItem || b.item, product: q.evProd ? { name: q.evProd.name, price: money(q.evProd.price_aed) || 'On request', status: q.evProd.status, image: q.evProd.image, link: q.evProd.link, read_on: q.evProd.read_on } : null, name: q.evLead.name, phone: q.evLead.phone, email: q.evLead.email, when: q.evLead.when, place: q.evLead.place, notes: q.evLead.notes, channel: 'Web chat' } : null;
return [{ json: { visitor: r.v, sid: r.sid, title, data, email, answer: { reply, cards, quick, title, pending: pending && pending.active ? pending.view : null, booking: last } } }];
