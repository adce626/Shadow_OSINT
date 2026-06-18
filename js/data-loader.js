const DATA_URL = 'data/resources.json';
let appData = null;

async function loadResources() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    data.categories.forEach(cat => {
      cat.count = cat.resources.length;
    });

    data.total_resources = data.categories.reduce((sum, c) => sum + c.count, 0);
    appData = data;
    return data;
  } catch (err) {
    console.error('Failed to load resources:', err);
    return null;
  }
}

function getAllResources() {
  if (!appData) return [];
  return appData.categories.flatMap(cat =>
    cat.resources.map(r => ({ ...r, category: cat.id, categoryTitle: cat.title }))
  );
}
