---
argomento: 01-python
titolo: Prova 01-python
---

## torch {#c-torch}
cosa: Base.
cerca: torch

```python
import torch

x = torch.arange(6.0).reshape(2, 3).requires_grad_()
y = (x ** 2).sum()
y.backward()
print(x.grad.tolist(), torch.cuda.is_available())
```
