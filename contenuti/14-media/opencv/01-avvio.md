---
argomento: avvio
titolo: Conversione immagini
intro: Python con opencv-python e NumPy.
---

## Invertire i canali rosso e blu {#esempio}
sintassi: cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
cosa: Trasforma un pixel dal formato BGR al formato RGB.
cerca: OpenCV Invertire i canali rosso e blu Conversione immagini
livello: base

L’uscita è [30, 20, 10]. L’ordine dei canali cambia, mentre il canale verde resta in posizione centrale.

```python
import cv2
import numpy as np

bgr = np.array([[[10, 20, 30]]], dtype=np.uint8)
rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
print(rgb[0, 0].tolist())
```
