# Uso: pip install playwright && playwright install chromium && python tests/test.py
from pathlib import Path
from playwright.sync_api import sync_playwright
app=(Path(__file__).parent.parent/'www'/'index.html').resolve().as_uri()
with sync_playwright() as p:
    g=p.chromium.launch().new_page(); errors=[]
    g.on('pageerror',lambda e:errors.append(str(e))); g.goto(app); g.wait_for_timeout(1200)
    for t in ['Hoy','Archivos','Tareas','Actividad','Chat']: g.click(f'#tabs button:text-is("{t}")')
    r=g.evaluate('''()=>{const base={tasks:['a','b'],habits:[{name:'leer',days:['1']}]};
      const pc={tasks:['a','b','pc'],habits:[{name:'leer',days:['1','2']}]};
      const cel={tasks:['b','cel'],habits:[{name:'leer',days:['1','3']}],updated:5};
      const m=mergeMe(base,pc,cel);return [m.tasks.sort(),m.habits[0].days.sort()]}''')
    assert r==[['b','cel','pc'],['1','2','3']], r
    assert not errors, errors
    print('OK: la app abre y la sincronización fusiona sin perder datos')
