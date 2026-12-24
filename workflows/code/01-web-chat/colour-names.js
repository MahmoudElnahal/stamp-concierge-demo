// A customer says black, the sheet says Noir. Expand each colour to every name used in the sheet.
const groups = [
 ['black','noir','noire'],
 ['white','blanc','craie','nata','neige','new white','creme','cream','chantilly','ecru'],
 ['beige','craie','nata','sesame','poussiere','ecru'],
 ['grey','gray','gris','graphite','ardoise','etain','beton','plomb','platine'],
 ['taupe','etoupe'],
 ['brown','tan','camel','cognac','caramel','gold','chai','ebene','bai brun','fauve','havane','marron','alezan','brun'],
 ['pink','rose','bubblegum','bubble gum','framboise','azalee','confetti','sakura','mexico','dragee'],
 ['red','rouge','geranium','radieux','casaque','sanguine'],
 ['burgundy','bordeaux','rouge h','rouge grenat','wine','maroon'],
 ['blue','bleu','jean','saphir','saphire','indigo','caban','celeste','glacier','abysse','navy'],
 ['green','vert','amande','cypress','cypres','mousse','jade','lime','peppermint'],
 ['yellow','jaune','mimosa','mango','poussin','bourgeon'],
 ['purple','mauve','violet','lilac','cassis'],
 ['orange'], ['silver','argent'], ['himalaya']
];
const j = $input.first().json;
try {
  const u = JSON.parse(j.choices[0].message.content);
  const said = String($('Route').first().json.text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const asked = (u.colors || []).map(c => String(c).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()).filter(Boolean);
  // An exact Hermes shade in their own words (Rouge H, Rose Sakura, Etoupe) stays exact
  const exactShade = asked.filter(c => said.includes(c) && c.includes(' '));
  const out = new Set(exactShade.length ? exactShade : asked);
  if (!exactShade.length) groups.forEach(g => { if (asked.some(c => g[0] === c || (g[1] === c && c !== 'craie'))) g.forEach(x => out.add(x)); });
  u.colors = Array.from(out);
  // Keep sold pieces in the search, so the answer can say that a piece is sold
  if (u.availability !== 'sold') u.availability = 'any';
  j.choices[0].message.content = JSON.stringify(u);
} catch (e) {}
return [{ json: j }];
