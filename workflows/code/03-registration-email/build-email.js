const TO = 'you@example.com';
const d = $input.first().json;
const st = $getWorkflowStaticData('global');
const day = new Date().toISOString().slice(0, 10);
if (st.day !== day) { st.day = day; st.n = 0; }
st.n += 1;
if (st.n > 60) return [];
const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kinds = { buy: 'Wants to buy', visit: 'Wants an appointment', source: 'Wants us to find a piece', sell: 'Wants to sell a piece', callback: 'Wants a call back' };
const state = d.event === 'updated' ? 'Updated request' : d.event === 'cancelled' ? 'Cancelled request' : 'New confirmed request';
const test = /(^|[^a-z])test([^a-z]|$)/i.test(String(d.name || '')) ? 'TEST - ' : '';
const p = d.product || null;
// Only load pictures and links from the hosts you trust
const IMAGE_HOST = 'https://images.example.com/', SHOP_HOST = 'https://shop.example.com/';
const okImg = p && String(p.image || '').startsWith(IMAGE_HOST) ? p.image + (p.image.includes('?') ? '&' : '?') + 'width=700' : '';
const okLink = p && String(p.link || '').startsWith(SHOP_HOST) ? p.link : '';
const rows = [['Name', d.name], ['Phone', d.phone], ['Email', d.email], ['Piece', p ? p.name : d.item], ['Price on site', p ? p.price : ''], ['Status on site', p ? p.status : ''], ['Preferred time', d.when], ['Where', d.place], ['Notes', d.notes], ['Came from', d.channel], ['Confirmed at', $now.setZone('Asia/Dubai').toFormat('d LLL yyyy, h:mm a') + ' Dubai']].filter(r => r[1]);
const digits = String(d.phone || '').replace(/[^0-9]/g, '');
const F = "font-family:Jost,'Century Gothic',Futura,'Trebuchet MS',Arial,sans-serif;";
const html = '<div style="background:#f3ece0;padding:22px 12px;' + F + '">'
 + '<div style="max-width:580px;margin:auto;background:#ffffff;border:1px solid #e5dccd">'
 + '<div style="background:#1c1c1c;color:#f5ead6;padding:12px 24px;font-size:12px;letter-spacing:1px">CONCEPT DEMO FOR STAMP, BUILT BY MAHMOUD ELNAHHAL</div>'
 + (okImg ? '<img src="' + esc(okImg) + '" alt="" width="580" style="display:block;width:100%;height:auto;max-height:420px;object-fit:cover">' : '')
 + '<div style="padding:26px 24px 8px"><div style="font-size:13px;color:#6b1f2a">' + esc(state) + '</div>'
 + '<div style="font-size:26px;line-height:1.25;color:#1c1c1c;margin:4px 0 2px">' + esc(kinds[d.kind] || 'Request') + '</div>'
 + '<div style="font-size:15px;color:#7a7166">Reference ' + esc(d.ref) + '</div></div>'
 + '<div style="padding:8px 24px 6px"><table style="width:100%;border-collapse:collapse;font-size:15px;color:#1c1c1c">'
 + rows.map(r => '<tr><td style="padding:10px 12px 10px 0;border-bottom:1px solid #eee5d6;color:#7a7166;width:120px;vertical-align:top">' + esc(r[0]) + '</td><td style="padding:10px 0;border-bottom:1px solid #eee5d6;vertical-align:top"><bdi>' + esc(r[1]) + '</bdi></td></tr>').join('') + '</table></div>'
 + '<div style="padding:16px 24px 26px">'
 + (digits.length > 7 && d.event !== 'cancelled' ? '<a href="https://wa.me/' + digits + '" style="display:inline-block;background:#1c1c1c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:24px;font-size:15px;margin:0 8px 8px 0">Reply on WhatsApp</a>' : '')
 + (okLink ? '<a href="' + esc(okLink) + '" style="display:inline-block;color:#1c1c1c;text-decoration:none;border:1px solid #1c1c1c;padding:11px 22px;border-radius:24px;font-size:15px">Open the piece</a>' : '')
 + '<p style="font-size:13px;line-height:1.6;color:#7a7166;margin:16px 0 0">Prices and stock come from the demo catalogue' + (p && p.read_on ? ', read on ' + esc(p.read_on) : '') + '. The team checks them before answering the client. This demo email goes to the demo owner only.</p>'
 + '</div></div></div>';
const subject = test + state + ' ' + (d.ref || '') + ': ' + (d.name || 'Client') + ', ' + (p ? p.name : (d.item || kinds[d.kind] || '')).slice(0, 80);
return [{ json: { subject, html, payload: { sender: { name: 'STAMP Concept Demo', email: 'sender@example.com' }, to: [{ email: TO, name: 'Demo owner' }], subject, htmlContent: html, tags: ['stamp-demo'] } } }];
