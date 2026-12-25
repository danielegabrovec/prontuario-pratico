---
argomento: avvio
titolo: Conversione audio
intro: Terminale con FFmpeg e FFprobe. Usa una cartella temporanea vuota.
---

## Creare un campione di prova silenzioso {#esempio}
sintassi: ffmpeg -f lavfi -i anullsrc -t 1 file.wav
cosa: Genera un secondo di silenzio mono e verifica la durata del file WAV.
cerca: FFmpeg Creare un campione di prova silenzioso Conversione audio
livello: base

Il file ha un canale e durata di un secondo. L’opzione -n impedisce di sovrascrivere un file già presente.

```bash
ffmpeg -n -f lavfi -i anullsrc=r=48000:cl=mono -t 1 prova.wav
ffprobe -v error -show_entries stream=channels,duration prova.wav
```
