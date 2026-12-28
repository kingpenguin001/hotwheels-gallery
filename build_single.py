import json,base64,io
from PIL import Image
cars=json.load(open('cars.json'))
def b64(path,size,q):
    im=Image.open(path);im.thumbnail((size,size));buf=io.BytesIO();im.save(buf,'JPEG',quality=q,optimize=True,progressive=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode()
imgs={c['code']:{'t':b64(f"img/thumb/{c['code']}.jpg",480,72),'f':b64(f"img/full/{c['code']}.jpg",1200,78)} for c in cars}
html=open('index.html').read()
inline='<script>window.CARS='+json.dumps(cars)+';window.IMAGES='+json.dumps(imgs)+';</script>'
html=html.replace('<script src="cars.js"></script>',inline)
html = html.replace('<script src="real-data.js"></script>', '')
def inline_asset(text, path, mime):
    with open(path, 'rb') as asset:
        encoded = base64.b64encode(asset.read()).decode()
    return text.replace(path, f'data:{mime};base64,{encoded}')

with open('garage.css') as stylesheet:
    styles = inline_asset(stylesheet.read(), 'fonts/barlow-condensed.woff2', 'font/woff2')
with open('fonts/OFL.txt') as license_file:
    styles = f"/* {license_file.read()} */\n{styles}"
html = html.replace('<link rel="stylesheet" href="garage.css">', f'<style>{styles}</style>')
for image in ['img/ruhaan.webp', 'img/garage.webp']:
    html = inline_asset(html, image, 'image/webp')
open('ruhaans-car-collection.html','w').write(html)
