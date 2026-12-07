#!/usr/bin/env bash
# loop.sh <roh.mp3> <ziel.mp3>  – Stille trimmen, nahtloser Loop (Ende -> Anfang, 3 s qsin-Crossfade), Loudnorm -18 LUFS / -1.5 dBTP 2-Pass, mp3 96 kbps
set -euo pipefail
in=$1; out=$2; X=3; b=$(basename "$out" .mp3)
ffmpeg -v error -y -i "$in" -af "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse" -c:a pcm_s16le tmp/$b-trim.wav
L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 tmp/$b-trim.wav)
ffmpeg -v error -y -i tmp/$b-trim.wav -filter_complex "[0:a]asplit[a][b];[a]atrim=start=$X,asetpts=PTS-STARTPTS[body];[b]atrim=0:$X,asetpts=PTS-STARTPTS[head];[body][head]acrossfade=d=$X:c1=qsin:c2=qsin" -c:a pcm_s16le tmp/$b-loop.wav
m=$(ffmpeg -nostats -i tmp/$b-loop.wav -af loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$m" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i tmp/$b-loop.wav -af "loudnorm=I=-18:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=44100" -ar 44100 -ac 2 -c:a libmp3lame -b:a 96k -id3v2_version 0 -map_metadata -1 "$out"
