---
argomento: 01-python
titolo: Prova 01-python
---

## Pillow {#c-pillow}
cosa: EXIF.
cerca: pillow

```python
from PIL import Image, ImageOps

im = Image.open('foto.jpg')
print(im.size, im.getexif()[0x0112], ImageOps.exif_transpose(im).size)
logo = Image.open('logo.png')
print(logo.mode, logo.getpixel((0, 0)))
im.thumbnail((100, 100))
im.save('mini.jpg')
```
