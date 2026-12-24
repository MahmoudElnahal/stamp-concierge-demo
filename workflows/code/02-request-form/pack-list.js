const money = v => Number(v) > 0 ? 'AED ' + Math.round(Number(v)).toLocaleString('en-US') : 'On request';
return [{ json: { items: $input.all().map(i => i.json).filter(p => p.id && p.name).map(p => [p.id, p.name, p.brand, p.category, p.model, p.size, p.leather, p.hardware, money(p.price_aed), p.status === 'Sold' ? 1 : 0, String(p.image || '')]) } }];
