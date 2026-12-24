#!/bin/sh
# Remakes src/assets/fonts/newsreader-*.woff2 from Google Fonts' sources (needs uvx).
#
# Google serves Newsreader whole, whatever range is asked for: 132 KB upright and
# 147 KB italic. The site uses weights 400-600, Latin text, and optical sizes from
# body text up (the italic only at text size), which comes to 66 KB and 42 KB.
set -e
cd "$(dirname "$0")/.."
out=src/assets/fonts
tmp=$(mktemp -d)
base=https://github.com/google/fonts/raw/main/ofl/newsreader
curl -fsSL -o "$tmp/roman.ttf" "$base/Newsreader%5Bopsz%2Cwght%5D.ttf"
curl -fsSL -o "$tmp/italic.ttf" "$base/Newsreader-Italic%5Bopsz%2Cwght%5D.ttf"
curl -fsSL -o "$out/newsreader-OFL.txt" "$base/OFL.txt"

fonttools() { uvx --from 'fonttools[woff]' fonttools "$@"; }
# The range Google calls "latin".
latin='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'

fonttools varLib.instancer "$tmp/roman.ttf" wght=400:600 opsz=18:60 -q -o "$tmp/roman-cut.ttf"
fonttools varLib.instancer "$tmp/italic.ttf" wght=400:600 opsz=18 -q -o "$tmp/italic-cut.ttf"
for face in roman italic; do
  fonttools subset "$tmp/$face-cut.ttf" --unicodes="$latin" --flavor=woff2 \
    --layout-features='kern,liga,calt,ccmp,locl,mark,mkmk,tnum,lnum,pnum,onum' \
    --output-file="$out/newsreader-$face.woff2"
done
rm -r "$tmp"
