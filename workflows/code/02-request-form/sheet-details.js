const c = $('Check Request').first().json;
return [{ json: { lead: Object.assign({}, c.email, { sid: c.sid }), log: null } }];
