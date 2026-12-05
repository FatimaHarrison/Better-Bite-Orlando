const fs = require('node:fs');
const path = require('node:path');
const guide = 'src/constants/mobileGuideContent.ts';
const route = 'src/app/resource/[page].tsx';
function replaceOnce(s, from, to) {
  if (s.split(from).length !== 2) throw new Error('Expected exactly one occurrence: ' + from);
  return s.replace(from, to);
}
try {
  if (!fs.existsSync('app.json') || !fs.existsSync(guide) || !fs.existsSync(route)) throw new Error('Run from mobile/');
  let g = fs.readFileSync(guide, 'utf8');
  let r = fs.readFileSync(route, 'utf8');
  if (g.includes('MOBILE_GUIDE_IMAGES') && r.includes('MOBILE_GUIDE_IMAGES')) { console.log('Screenshot guide already installed.'); process.exit(0); }
  if (g.includes('MOBILE_GUIDE_IMAGES') || r.includes('MOBILE_GUIDE_IMAGES')) throw new Error('Partial installation detected; review files before retrying.');
  g = g.replace(/\r\n/g, '\n'); r = r.replace(/\r\n/g, '\n');
  const registry = "\nexport const MOBILE_GUIDE_IMAGES: Record<string, number> = {\n    \"mobile-guide-home\": require(\"../../assets/resource-pages/mobile-guide/home.jpg\"),\n    \"mobile-guide-grocery-filters\": require(\"../../assets/resource-pages/mobile-guide/grocery-filters.jpg\"),\n    \"mobile-guide-grocery-map\": require(\"../../assets/resource-pages/mobile-guide/grocery-map.jpg\"),\n    \"mobile-guide-restaurant-filters\": require(\"../../assets/resource-pages/mobile-guide/restaurant-filters.jpg\"),\n    \"mobile-guide-recipe-details\": require(\"../../assets/resource-pages/mobile-guide/recipe-details.jpg\"),\n    \"mobile-guide-favorites\": require(\"../../assets/resource-pages/mobile-guide/favorites.jpg\"),\n    \"mobile-guide-profile-preferences\": require(\"../../assets/resource-pages/mobile-guide/profile-preferences.jpg\"),\n    \"mobile-guide-resources\": require(\"../../assets/resource-pages/mobile-guide/resources.jpg\"),\n};\nconst image = (name: string, alt: string): ResourceBlock => ({ kind: \"image\", asset: `mobile-guide-${name}`, alt });\n";
  g = replaceOnce(g, 'const sections = [', registry + '\nconst sections = [');
  for (const [from,to] of [["        link(\"Open Home\", \"index.html\"),", "        image(\"home\", \"Personalized Home with three food discovery cards and bottom navigation\"),\n        link(\"Open Home\", \"index.html\"),"], ["        link(\"Find groceries\", \"groceries.html\"),", "        image(\"grocery-filters\", \"Food categories, ZIP code and search radius\"),\n        image(\"grocery-map\", \"Grocery search results and interactive map when available\"),\n        link(\"Find groceries\", \"groceries.html\"),"], ["        link(\"Explore restaurants\", \"restaurants.html\"),", "        image(\"restaurant-filters\", \"Restaurant dietary filters and search radius\"),\n        link(\"Explore restaurants\", \"restaurants.html\"),"], ["        link(\"Explore recipes\", \"recipes.html\"),", "        image(\"recipe-details\", \"Recipe details, servings and ingredient tab\"),\n        link(\"Explore recipes\", \"recipes.html\"),"], ["        link(\"Open Favorites\", \"favorites.html\"),", "        image(\"favorites\", \"Favorites organized into groceries, restaurants and recipes\"),\n        link(\"Open Favorites\", \"favorites.html\"),"], ["        link(\"My Account\", \"profile.html\"), link(\"Resources\", \"resources.html\"),", "        image(\"profile-preferences\", \"Profile ZIP code and dietary preferences\"),\n        image(\"resources\", \"Resources grouped by topic\"),\n        link(\"My Account\", \"profile.html\"), link(\"Resources\", \"resources.html\"),"], ["Search and review results on the map or in the list. Open details for more information or directions.", "Search and review results in the list or on the map when available. Open details for more information or directions."], ["Open Profile to edit your name, ZIP code, dietary preferences and notification settings, or change your password.", "Open Profile to edit your name, ZIP code, dietary preferences and notification settings. Password changes depend on backend availability."], ["You can manage personal information, your ZIP code, dietary preferences, notification settings and password.", "You can manage personal information, your ZIP code, dietary preferences and notification settings. Password changes depend on backend availability."]]) {
    // Open Favorites appears in FAQ as well; only update the main guide block.
    if (from.includes('link("Open Favorites"')) {
      const pos = g.indexOf('// Preserve the web FAQ');
      if (pos < 0) throw new Error('FAQ boundary not found');
      g = replaceOnce(g.slice(0,pos),from,to) + g.slice(pos);
    } else g = replaceOnce(g,from,to);
  }
  r = replaceOnce(r, 'import { MOBILE_GUIDE, mobileFaq }', 'import { MOBILE_GUIDE, MOBILE_GUIDE_IMAGES, mobileFaq }');
  r = replaceOnce(r, 'RESOURCE_IMAGES[block.asset] : undefined', '(MOBILE_GUIDE_IMAGES[block.asset] ?? RESOURCE_IMAGES[block.asset]) : undefined');
  r = replaceOnce(r, 'const maxHeight = isDiagram ? 360 : 260;', 'const maxHeight = block.asset?.startsWith("mobile-guide-") ? 480 : isDiagram ? 360 : 260;');
  for (const m of registry.matchAll(/require\("\.\.\/\.\.\/(assets[^"]+)"\)/g)) {
    if (!fs.existsSync(m[1])) throw new Error('Missing screenshot: '+m[1]);
  }
  fs.writeFileSync(guide,g); fs.writeFileSync(route,r);
  console.log('Updated native Getting Started guide with eight screenshots.');
  console.log('Run npx tsc --noEmit and verify the guide in Expo Go.');
} catch(e) { console.error(e.message); process.exitCode = 1; }
