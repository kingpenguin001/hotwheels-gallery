import openpyxl, collections, json, re, os
from PIL import Image, ImageOps, ImageDraw
PREFIX={'HOT WHEELS':'HW','MAJORETTE':'MJ','TEAMSTERZ':'TS','DACTOY':'DC'}
# The original Drive photos in these groups were numbered out of sheet order.
# Keep each image's filename as its code in both the grid and the offline viewer.
PHOTO_CODES = {
    'HW004': 'HW005', 'HW005': 'HW004',
    'HW028': 'HW029', 'HW029': 'HW030', 'HW030': 'HW028',
    'MJ006': 'MJ007', 'MJ007': 'MJ006',
}

# Match the photo and original label so subsequent spreadsheet edits take priority.
MODEL_NAMES = {
    ('HW004', 'DATSUN BLUEBIRD 610'): 'DATSUN BLUEBIRD 510',
    ('HW008', 'CHRYSLER GROUP'): "'77 PACKIN' PACER",
    ('HW010', 'HOT WEENOSS'): 'HOT WHEENGS',
    ('HW011', 'DC&WBEL[S24]'): 'BATMOBILE',
    ('HW016', 'MAGIC BALL 8'): 'DECIDEDLY GO (MAGIC 8 BALL)',
    ('HW019', 'SHEIBY COBRA'): 'SHELBY COBRA DAYTONA COUPE',
    ('HW022', 'FYL09'): 'BATCOPTER',
    ('HW024', 'BOOMBOX'): 'BOOM BOX',
    ('HW027', '1185MJ'): 'CHEVROLET CORVETTE',
    ('HW028', 'TOYOTA GR SUPERA'): 'TOYOTA GR SUPRA',
    ('HW030', '1186MJ'): 'TOTAL DISPOSAL (RECYCLING TRUCK)',
    ('HW034', 'JAGUAR F-TYEE PROJECT JECT 7'): 'JAGUAR F-TYPE PROJECT 7',
    ('MJ002', 'MJ13S'): 'POLICE BOAT (MJ13S)',
    ('MJ005', 'MJ163S'): 'POLICE HELICOPTER (MJ163S)',
    ('MJ006', 'DICKIE'): 'FIAT 500E',
}

files={re.sub(r'[^A-Z0-9]','',f[:-4].upper()):f for f in os.listdir('drive') if f.lower().endswith('.jpg')}
ws=openpyxl.load_workbook('drive/Ruhaans Car Collection.xlsx').active
c=collections.Counter(); cars=[]
os.makedirs('img/thumb',exist_ok=True); os.makedirs('img/full',exist_ok=True)
for r in ws.iter_rows(min_row=2,max_col=5,values_only=True):
    if not r[1]: continue
    c[r[2]]+=1
    key=f"{PREFIX[r[2]]}{c[r[2]]:03d}"
    key = PHOTO_CODES.get(key, key)
    label = str(r[1]).strip()
    model = MODEL_NAMES.get((key, label), label)
    src=files.pop(key)
    im=ImageOps.exif_transpose(Image.open('drive/'+src)).convert('RGB')
    g=im.convert('L'); w,h=im.size
    xs=range(0,w,max(1,w//100)); avg=lambda y:sum(g.getpixel((x,y)) for x in xs)/len(xs)
    cut=h
    for y in range(int(h*0.7),h-20):
        if avg(y)>=252 and avg(y+10)>=252 and avg(y+20)>=250: cut=y; break
    if cut<h: im=im.crop((0,0,w,cut))
    print(src,(w,h),'->',im.size)
    a=im.copy(); a.thumbnail((1600,1600)); a.save(f'img/full/{key}.jpg',quality=82,optimize=True,progressive=True)
    b=im.copy(); b.thumbnail((600,600)); b.save(f'img/thumb/{key}.jpg',quality=78,optimize=True,progressive=True)
    q=r[4]; qty=int(re.match(r'\d+',str(q)).group()) if q else 1
    cars.append(dict(id=len(cars)+1,code=key,model=model,brand=r[2].strip(),rating=int(r[3]),qty=qty))
print('unmatched files:',files)
json.dump(cars,open('cars.json','w'),indent=1)
open('cars.js','w').write('window.CARS='+json.dumps(cars,indent=1)+';\n')
