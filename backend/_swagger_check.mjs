import { swaggerSpec } from './src/config/swagger.js';
const paths = Object.keys(swaggerSpec.paths || {});
console.log('OK');
console.log('Total paths:', paths.length);
console.log('Tags:', (swaggerSpec.tags || []).map(t => t.name).join(', '));
console.log('Paths by tag:');
const byTag = {};
for (const [p, ops] of Object.entries(swaggerSpec.paths)) {
  for (const [method, op] of Object.entries(ops)) {
    const tag = (op.tags && op.tags[0]) || 'untagged';
    byTag[tag] = (byTag[tag] || 0) + 1;
  }
}
console.log(byTag);
