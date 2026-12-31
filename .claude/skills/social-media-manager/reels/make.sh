#!/bin/bash
# make.sh <framesDir> <out.mp4>
# Builds a Reel from render.cjs frames: slow zoom per slide, 0.25 s crossfades,
# per-slide durations from durs.txt, original synth pad audio (made here with
# ffmpeg, no licensed music), then a <3 MB copy at <out>-sm.mp4 for Drive.
set -e
D=$1; OUT=$2; T=0.25
HERE="$(cd "$(dirname "$0")" && pwd)"
AUD="$(dirname "$OUT")/pad.wav"  # generated outside the repo
if [ ! -f "$AUD" ]; then
  # Original soft chord pad (Cmaj7 then Am7), 45 s, quiet.
  ffmpeg -y -loglevel error \
    -f lavfi -i "sine=f=261.63:d=45" -f lavfi -i "sine=f=329.63:d=45" -f lavfi -i "sine=f=392.0:d=45" -f lavfi -i "sine=f=493.88:d=45" \
    -filter_complex "[0][1][2][3]amix=inputs=4,volume=0.6,tremolo=f=0.25:d=0.35,lowpass=f=1800,aecho=0.8:0.7:120|240:0.25|0.15,afade=t=in:d=2" \
    -ar 44100 -ac 2 "$AUD"
fi
files=($(ls $D/[0-9][0-9].png | sort)); n=${#files[@]}
dl=($(cat $D/durs.txt))
inputs=""; filt=""; off=0; prev=v0; total=0
for i in "${!files[@]}"; do
  d=${dl[$i]}; [ $i -eq $((n-1)) ] && d=$(python3 -c "print($d+1.0)")
  inputs="$inputs -loop 1 -t $d -i ${files[$i]}"
  fi=$(python3 -c "print(round($d*30))")
  filt="$filt[$i]zoompan=z='1+0.02*on/$fi':d=$fi:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=30[v$i];"
  if [ $i -gt 0 ]; then off=$(python3 -c "print(round($off+$pd-$T,3))"); filt="$filt[$prev][v$i]xfade=transition=fade:duration=$T:offset=$off[x$i];"; prev=x$i; fi
  pd=$d; total=$(python3 -c "print($total+$d)")
done
total=$(python3 -c "print($total-($n-1)*$T)")
ffmpeg -y -loglevel error $inputs -i "$AUD" -filter_complex "${filt}[$prev]format=yuv420p[out]" -map "[out]" -map $n:a \
  -af "afade=t=out:st=$(python3 -c "print($total-1.5)"):d=1.5" -c:v libx264 -preset slow -b:v 900k -maxrate 1200k -bufsize 3000k \
  -c:a aac -b:a 96k -t $total -movflags +faststart "$OUT"
SM="${OUT%.mp4}-sm.mp4"
ffmpeg -y -loglevel error -i "$OUT" -c:v libx264 -preset slow -b:v 620k -maxrate 620k -bufsize 1240k -c:a aac -b:a 96k -movflags +faststart "$SM"
echo "$SM $(sha256sum "$SM" | cut -c1-64) $(stat -c %s "$SM") ${total}s"
