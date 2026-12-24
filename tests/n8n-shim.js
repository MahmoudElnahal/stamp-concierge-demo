// Runs an n8n Code node outside n8n: gives it $input, $('Node name') and the workflow static data.
const fs = require('node:fs'), path = require('node:path');
module.exports = function run(file, { input = [], nodes = {}, state = {} } = {}) {
  const wrap = list => ({ all: () => list.map(json => ({ json })), first: () => ({ json: list[0] }), isExecuted: list.length > 0 });
  const $ = name => { if (!nodes[name]) throw new Error('No data for node ' + name); return wrap(nodes[name]); };
  const code = fs.readFileSync(path.join(__dirname, '..', 'workflows', 'code', file), 'utf8');
  return new Function('$input', '$', '$getWorkflowStaticData', code)(wrap(input), $, () => state);
};
