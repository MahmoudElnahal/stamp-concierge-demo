// The chat may only say a request is registered when it really is. Real confirmations are written later, in Check and Finish.
const j = $input.first().json;
try {
  const q = $('Search Sheet').first().json;
  const o = JSON.parse(j.choices[0].message.content);
  const t = String(o.reply || '');
  const claims = /(request|reservation|booking|appointment|order)[^.!?]{0,60} (is|are|has been|have been) (now )?(registered|confirmed|booked|reserved)/i.test(t) || /(demande|réservation|rendez-vous)[^.!?]{0,60} (est|a été|a bien été) (bien )?(enregistr|confirm|réserv)/i.test(t) || /(^|[^\u0621-\u064a])(تم|اتسجل|سجلت|سجلنا|حجزت|حجزنا) ?(تسجيل|تأكيد|تاكيد|حجز|الحجز|طلب|لك)/.test(t);
  const hedged = /(not yet|once|until|before your|after)/i.test(t);
  if (claims && !hedged && !q.event && !q.bookings.some(b => b.status !== 'Cancelled')) {
    o.reply = q.pending && q.pending.active ? '' : ({ en: 'Nothing is registered yet. Tell me which piece you would like, with your name and WhatsApp number, and I will prepare a summary for you to confirm.', fr: 'Rien n\'est encore enregistré. Dites-moi quelle pièce vous souhaitez, avec votre nom et votre numéro WhatsApp, et je prépare un récapitulatif à confirmer.', ar: 'لم يتم تسجيل أي طلب بعد. اكتب لي القطعة المطلوبة مع الاسم ورقم الواتساب، وسأجهز ملخصاً للتأكيد.' })[q.lang];
    o.show = [];
    o.quick = [];
    j.choices[0].message.content = JSON.stringify(o);
  }
  // A number without its country, or with a wrong length, gets one short question of its own
  if (q.ask && q.ask_now) {
    const say = q.ask === 'country'
      ? ({ en: 'Which country is this number from?', fr: 'De quel pays est ce numéro ?', ar: 'هذا الرقم من أي دولة؟' })[q.lang]
      : ({ en: 'The number ' + q.typed + ' does not look complete. Could you check it and send it again, please?', fr: 'Le numéro ' + q.typed + ' semble incomplet. Pourriez-vous le vérifier et me le renvoyer ?', ar: 'الرقم ' + q.typed + ' يبدو غير مكتمل. ممكن تراجعه وترسله مرة ثانية؟' })[q.lang];
    // Keep the rest of the answer only when their message held more than a name, a number or a country
    const words = String($('Route').first().json.text).split(/[ ,]+/).filter(w => /[a-z\u0621-\u064a]{2}/i.test(w)).length;
    const rest = words < 6 ? '' : String(o.reply || '').split(/(?<=[.!?\u061f])[ ]+/).filter(x => x && !/[?\u061f]/.test(x)).join(' ');
    o.reply = (rest ? rest + ' ' : '') + say;
    o.show = [];
    o.quick = q.ask === 'country' ? ({ en: ['United Arab Emirates', 'Saudi Arabia', 'France'], fr: ['Émirats arabes unis', 'Arabie saoudite', 'France'], ar: ['الإمارات', 'السعودية', 'مصر'] })[q.lang] : [];
    j.choices[0].message.content = JSON.stringify(o);
  }
} catch (e) {}
return [{ json: j }];
