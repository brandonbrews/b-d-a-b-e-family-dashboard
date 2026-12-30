import json, re, sys
src, added_p, marks_p, out = sys.argv[1:5]
base = json.load(open(src))
def lines(p):
    res = {}
    for l in open(p):
        l = l.strip()
        if not l: continue
        o = json.loads(l); res[o['id']] = o.get('data') or {}
    return res
added, marks = lines(added_p), lines(marks_p)
R = {}
for b in base: R[b['id']] = dict(b)
for i, a in added.items():
    r = R.get(i, {'id': i, 'favs': [], 'tried': False, 'cuisine': '', 'total': None, 'about': '', 'steps': [], 'link': ''})
    for k in ['name','cat','cuisine','total','about','steps','link','ing']:
        if k in a: r[k] = a[k]
    R[i] = r
EM = [(r'pizza','🍕'),(r'taco|burrito|enchilada|quesadilla|fajita|nacho','🌮'),(r'burger','🍔'),(r'spaghetti|pasta|noodle|lasagn|mac|ramen|udon|lo mein|pad thai|penne|linguine|fettuccine|orzo|gnocchi','🍝'),
(r'soup|stew|chili|chowder|pho|zuppa|bisque|gumbo|curry|tagine|dal|dahl|masala','🍲'),(r'salad','🥗'),(r'pancake|waffle|crepe','🥞'),(r'egg|omelet|frittata|shakshuka|quiche','🍳'),
(r'cookie','🍪'),(r'cake|cupcake','🍰'),(r'pie|tart|cobbler|crisp','🥧'),(r'bread|loaf|biscuit|roll|focaccia|muffin|scone|bagel','🍞'),(r'rice|risotto|bibimbap|paella|fried rice|pilaf','🍚'),
(r'chicken|turkey','🍗'),(r'shrimp|prawn','🍤'),(r'fish|salmon|cod|tuna|clam|crab|halibut|tilapia|mussel','🐟'),(r'steak|beef|pork|lamb|rib|brisket|meatball|sausage|bacon','🥩'),
(r'sandwich|panini|sub|wrap|grilled cheese','🥪'),(r'dumpling|potsticker|gyoza|bao','🥟'),(r'potato|fries','🥔'),(r'smoothie|shake|lemonade|drink|tea|cocoa','🥤'),(r'ice cream|sorbet|popsicle','🍨'),
(r'dip|salsa|sauce|hummus|guac|dressing|pesto','🥣'),(r'broccoli|carrot|green bean|vegetable|veg|zucchini|squash|cauliflower|brussels|asparagus|kale|spinach','🥦'),(r'brownie|chocolate|fudge','🍫'),(r'oat|granola|porridge|cereal','🥣')]
def emoji(r):
    t = (r.get('name','')).lower()
    for p,e in EM:
        if re.search(p,t): return e
    t2 = (r.get('cat','')+' '+r.get('about','')).lower()
    for p,e in EM:
        if re.search(p,t2): return e
    c = r.get('cat','')
    return '🍰' if c.startswith('Dessert') else '🍳' if c.startswith('Breakfast') else '🥗' if c.startswith('Veg') else '🍽️'
def kind(c):
    c = c or ''
    if c.startswith('Breakfast'): return 'Breakfast'
    if c.startswith('Dessert'): return 'Treats'
    if c.startswith('Veg') : return 'Sides'
    if c.startswith('Main'): return 'Dinner'
    if c.startswith('Drink'): return 'Drinks'
    if c.startswith('Sauce'): return 'Other'
    return 'Other'
outl = []
for i, r in R.items():
    m = marks.get(i, {})
    tried = m.get('tried') if m.get('tried') is not None else r.get('tried')
    favs = m.get('favs', r.get('favs') or [])
    o = {'id': i, 'name': r['name'], 'kind': kind(r.get('cat')), 'emoji': emoji(r)}
    if r.get('cuisine'): o['cuisine'] = r['cuisine']
    if r.get('total'): o['min'] = r['total']
    if r.get('about'): o['about'] = r['about'][:160]
    if favs: o['favs'] = favs
    if tried is True: o['tried'] = 1
    if not (r.get('steps') or r.get('link')): o['idea'] = 1
    outl.append(o)
outl.sort(key=lambda o: o['name'].lower())
json.dump({'updated': sys.argv[5], 'recipes': outl}, open(out,'w'), ensure_ascii=False, separators=(',',':'))
from collections import Counter
print(len(outl), Counter(o['kind'] for o in outl), Counter(o['emoji'] for o in outl).most_common(8), sum('tried' in o for o in outl), sum('idea' in o for o in outl))
