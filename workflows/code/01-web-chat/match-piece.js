// When a customer wants to buy or see a piece they named in words, tie the request to that row of the sheet
const j = $input.first().json;
try {
  const u = JSON.parse(j.choices[0].message.content);
  const norm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const isId = x => /^P[0-9]{3}$/.test(x);
  const route = $('Route').first().json;
  const shown = route.session.shown || [];
  // The reader sometimes gives the position of a shown piece (3) in place of its id
  if (u.item_id && !isId(u.item_id)) u.item_id = shown[Number(String(u.item_id).replace(/[^0-9]/g, '')) - 1] || '';
  if (['buy', 'visit'].includes(u.kind) && !isId(u.item_id) && !isId(route.item) && (u.item_text || !isId((route.session.lead || {}).item_id))) {
    const skip = ['hermes', 'hardware', 'leather', 'the', 'and', 'with', 'a', 'an', 'one', 'bag', 'watch', 'watches', 'this', 'that', 'to', 'of', 'in', 'for'];
    const words = x => norm(x).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
    const stock = $('Read Products').all().map(i => i.json).filter(p => p.id && p.status === 'Available');
    const said = ' ' + words(u.item_text + ' ' + route.text).join(' ') + ' ';
    const best = !u.item_text ? [] : stock.map(p => {
      const w = Array.from(new Set(words(p.name))).filter(x => x.length > 1 && !skip.includes(x));
      const hit = w.filter(x => said.includes(' ' + x + ' ')).length;
      return { id: p.id, hit, share: w.length ? hit / w.length : 0 };
    }).filter(x => x.hit >= 3 && x.share >= 0.7).sort((a, b) => b.share - a.share || b.hit - a.hit);
    if (best.length && (best.length === 1 || best[0].share > best[1].share || best[0].hit > best[1].hit)) u.item_id = best[0].id;
    else {
      // Every word they used fits exactly one piece: first among the pieces on screen, then in the whole list
      const own = words(u.item_text).length ? u.item_text : [u.brand].concat(u.models || [], u.sizes || []).join(' ');
      const asked = Array.from(new Set(words(own))).filter(x => !skip.includes(x));
      const fits = list => asked.length ? list.filter(p => { const n = words(p.name + ' ' + p.brand); return asked.every(x => n.includes(x)); }) : [];
      const near = fits(stock.filter(p => shown.includes(p.id))), all = fits(stock);
      if (near.length === 1) u.item_id = near[0].id;
      else if (all.length === 1) u.item_id = all[0].id;
      else {
        // Look in the sheet, so the answer never says a piece is missing without checking
        if (asked.length) u.search = true;
        if (u.kind === 'visit' && u.item_text) u.notes = ['Wants to see: ' + u.item_text, u.notes].filter(Boolean).join('. ');
      }
    }
  }
  j.choices[0].message.content = JSON.stringify(u);
} catch (e) {}
return [{ json: j }];
