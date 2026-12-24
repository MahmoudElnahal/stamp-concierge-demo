// Turn the number the customer typed into +code and number. No country code typed and no country said: ask, never assume.
const j = $input.first().json;
try {
  const u = JSON.parse(j.choices[0].message.content);
  const route = $('Route').first().json, old = route.session.lead || {};
  const R = {'4-5':'290','4-7':'683 690','5-5':'247 500 682','5-7':'677','5-9':'27','6-6':'298 299 672 681 687','6-7':'688','6-9':'376 508','6-10':'358','7-7':'238 239 246 248 269 291 297 501 592 597 673 674 676 678 679 680 691 692 960','7-8':'241 372 507 599 961','7-9':'220 231 243 252 354 423','7-10':'95 685','7-13':'43','8-8':'45 47 53 65 216 222 223 226 227 228 230 232 235 236 253 257 266 267 268 350 356 357 370 371 373 374 378 382 383 386 389 502 503 504 505 506 509 591 598 670 675 686 689 852 853 965 968 973 974 975 976 993','8-9':'359 377 385 387 855','8-10':'64 381','9-9':'32 33 34 36 40 41 46 48 51 56 61 66 84 93 94 211 212 213 218 221 224 233 237 240 242 244 245 249 250 251 254 255 256 258 260 261 262 263 264 265 351 352 353 355 375 380 420 421 590 593 594 595 596 886 962 963 966 967 970 971 972 992 994 995 996 998','9-10':'39 60 82 856','9-11':'31','9-12':'62','10-10':'1 7 20 30 44 52 57 58 63 81 90 91 92 98 225 229 234 850 880 964 977','10-11':'49 54 55','11-11':'86'};
  const len = {};
  Object.keys(R).forEach(k => R[k].split(' ').forEach(c => { len[c] = k.split('-').map(Number); }));
  const latin = String(route.text || '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => String(c.charCodeAt(0) & 15)).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  const plain = latin.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').toLowerCase();
  const fits = (c, v) => {
    let n = v;
    if (!['225', '229', '241', '242'].includes(c)) n = n.replace(/^0+/, '');
    if (c === '7' && /^8[0-9]{10}$/.test(n)) n = n.slice(1);
    const ok = c === '971' ? /^(5[0-9]{8}|[234679][0-9]{7})$/.test(n) : n.length >= len[c][0] && n.length <= len[c][1];
    return ok ? '+' + c + n : '';
  };
  const codeOf = d => [3, 2, 1].map(n => d.slice(0, n)).find(c => len[c]) || '';
  // Country said in words, or a bare code sent as the answer
  const names = { '971': 'uae|u\\.a\\.e\\.?|emirates|emirats|emirati|امارات|الامارات|اماراتي', '966': 'saudi|ksa|saoudite|السعوديه|السعودية|سعودي', '965': 'kuwait|koweit|الكويت|كويت', '974': 'qatar|قطر', '973': 'bahrain|bahrein|البحرين|بحرين', '968': 'oman|سلطنه عمان|سلطنة عمان', '20': 'egypt|egypte|مصر|مصري', '962': 'jordan|jordanie|الاردن', '961': 'lebanon|liban|لبنان', '33': 'france|فرنسا', '44': 'uk|u\\.k\\.?|united kingdom|britain|england|royaume uni|royaume-uni|بريطانيا|انجلترا', '1': 'usa|u\\.s\\.a?\\.?|united states|america|canada|etats unis|etats-unis|امريكا|كندا' };
  const said = Object.keys(names).find(c => new RegExp('(^|[^a-z\\u0621-\\u064a])(و|ب|من|في)?(' + names[c] + ')($|[^a-z\\u0621-\\u064a])').test(plain)) || '';
  const waiting = old.phone_raw || '';
  const typedCode = waiting && /^\s*(\+|00)?[0-9]{1,3}\+?\s*$/.test(latin) ? latin.replace(/[^0-9]/g, '').replace(/^00/, '') : '';
  let guess = String(u.phone_country || '').replace(/[^0-9]/g, '');
  if (!len[guess] || !/[a-z\u0621-\u064a]{2}/.test(plain) || (!waiting && names[guess])) guess = '';
  let cc = said || (len[typedCode] ? typedCode : '') || guess || old.phone_cc || '';
  // The number itself comes from their own message, never from the reader's version of it
  const seen = (latin.match(/(\+|00)?[ ]?[(]?[0-9][0-9 ().\/-]{4,}[0-9]\+?/g) || []).map(x => x.trim()).filter(x => x.replace(/[^0-9]/g, '').length >= 6);
  const tail = String(u.phone || '').replace(/[\u0660-\u0669\u06f0-\u06f9]/g, c => String(c.charCodeAt(0) & 15)).replace(/[^0-9]/g, '').slice(-5);
  const got = !tail ? '' : seen.find(x => x.replace(/[^0-9]/g, '').endsWith(tail)) || '';
  const st = { full: '', raw: '', cc: old.phone_cc || '', ask: '', typed: '', fresh: !!got || (!!waiting && !!cc) };
  let raw = '';
  if (got) {
    let d = got.replace(/[^0-9]/g, '');
    st.typed = got;
    const coded = got.includes('+') || d.startsWith('00');
    if (coded) {
      d = d.replace(/^00/, '');
      const c = codeOf(d);
      if (c) { st.cc = c; st.full = fits(c, d.slice(c.length)); }
      if (!st.full) st.ask = 'bad';
    } else if (/^(971[25]|9665|96[58][0-9]|97[34][0-9]|201[0-9]|33[67]|447|961[0-9]|9627)/.test(d) && d.length >= 10 && fits(codeOf(d), d.slice(codeOf(d).length))) {
      st.cc = codeOf(d); st.full = fits(st.cc, d.slice(st.cc.length));
    } else raw = d;
  } else if (waiting) raw = waiting;
  else if (old.phone && !String(old.phone).startsWith('+')) raw = String(old.phone).replace(/[^0-9]/g, '');
  if (raw) {
    st.typed = st.typed || raw;
    const n = raw.replace(/^0+/, '').length;
    if (cc) { st.cc = cc; st.full = fits(cc, raw); if (!st.full) st.ask = 'bad'; }
    else if (n < 6 || n > 12) st.ask = 'bad';
    else { st.ask = 'country'; st.raw = raw; }
  }
  u.phone_state = st;
  j.choices[0].message.content = JSON.stringify(u);
} catch (e) {}
return [{ json: j }];
