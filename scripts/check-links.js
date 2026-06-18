const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'resources.json');
const TIMEOUT = 15000;
const CONCURRENCY = 5;

async function checkUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const resp = await fetch(url, { method: 'HEAD', signal: controller.signal });
    clearTimeout(timeout);
    return { url, status: 'active', httpStatus: resp.status };
  } catch {
    try {
      const controller2 = new AbortController();
      const timeout2 = setTimeout(() => controller2.abort(), TIMEOUT);
      const resp = await fetch(url, { method: 'GET', signal: controller2.signal });
      clearTimeout(timeout2);
      return { url, status: 'active', httpStatus: resp.status };
    } catch {
      clearTimeout(timeout);
      return { url, status: 'down', httpStatus: 0 };
    }
  }
}

async function main() {
  console.log('Shadow OSINT Link Checker\n');

  if (!fs.existsSync(DATA_PATH)) {
    console.error('ERROR: resources.json not found at', DATA_PATH);
    process.exit(1);
  }

  const raw = fs.readFileSync(DATA_PATH, 'utf-8');
  const data = JSON.parse(raw);

  const allResources = [];
  data.categories.forEach(cat => {
    cat.resources.forEach(r => {
      allResources.push({ ...r, category: cat.title });
    });
  });

  console.log(`Loaded ${allResources.length} resources across ${data.categories.length} categories\n`);
  console.log('Checking links...\n');

  const results = { active: 0, down: 0, errors: 0, skipped: 0 };
  const downResources = [];

  const chunks = [];
  for (let i = 0; i < allResources.length; i += CONCURRENCY) {
    chunks.push(allResources.slice(i, i + CONCURRENCY));
  }

  for (const chunk of chunks) {
    const promises = chunk.map(async (r) => {
      if (!r.url || r.url === '' || r.url.startsWith('#')) {
        results.skipped++;
        return;
      }
      process.stdout.write(`  ${r.url} ... `);
      const result = await checkUrl(r.url);
      if (result.status === 'active') {
        results.active++;
        process.stdout.write(`✅ ${result.httpStatus}\n`);
      } else {
        results.down++;
        downResources.push({ name: r.name, url: r.url, category: r.category });
        process.stdout.write(`❌ DOWN\n`);
      }
    });
    await Promise.all(promises);
  }

  console.log(`\n--- Summary ---`);
  console.log(`  ✅ Active: ${results.active}`);
  console.log(`  ❌ Down:   ${results.down}`);
  console.log(`  ⏭ Skipped: ${results.skipped}`);
  if (results.errors) console.log(`  ⚠ Errors:  ${results.errors}`);

  if (downResources.length > 0) {
    console.log(`\n--- Broken Links ---`);
    downResources.forEach(r => {
      console.log(`  ❌ [${r.category}] ${r.name}: ${r.url}`);
    });

    downResources.forEach(r => {
      const cat = data.categories.find(c => c.title === r.category);
      if (cat) {
        const res = cat.resources.find(re => re.name === r.name);
        if (res) {
          console.log(`  -> Marking "${r.name}" as down`);
          res.status = 'down';
          res.last_checked = new Date().toISOString().split('T')[0];
        }
      }
    });

    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
    console.log(`\nUpdated resources.json with status changes.`);
  }

  console.log('\nDone.');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
