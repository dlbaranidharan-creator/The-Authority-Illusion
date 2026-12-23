# The Authority Illusion

A 78-second vertical Short (1080x1920, 24 fps), animated in code as a 3D paper pop-up book.

- `authority-illusion-short.mp4`: the finished film
- `chapters/`: the same film cut into five clips
- `thumbnail.png`, `captions.srt`
- `TREATMENT.md`, `lines.json`, `voices/`: treatment, script lines and voice recordings
- `fonts/`: fonts, under the SIL Open Font License (see `fonts/OFL.md`)
- `build/`: animation and audio source

## Rebuild

Needs Node, Playwright with Chromium, Python 3 with numpy and scipy, and ffmpeg.

```sh
cd build
npm install
python3 timeline.py          # line timings, captions.srt
python3 audio.py             # music, effects and voices -> mix.wav
node shoot.js still 0.6 40   # test frames -> stills/
node shoot.js seq 0 1        # all frames -> frames/ (seq WORKER WORKERS to split the work)
node shoot.js thumb          # thumbnail.png
ffmpeg -framerate 24 -i frames/%05d.jpg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000 \
  -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest ../authority-illusion-short.mp4
```

Scenes and camera are in `main.js`, characters in `chars.js`, paper and pop-up helpers in `lib.js`.
