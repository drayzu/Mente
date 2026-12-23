# sh tools/hojas.sh [names]: every stretch of the piece, in sheets; three at a time at most (the graphics card is shared).
# CEL=1: on a phone (capturas/cel-*.jpg).
[ -n "$CEL" ] && export CAP=390x844 && P=cel- && C=12 && W=200 || { P=; C=6; W=400; }
h(){ PUERTO=$1 node tools/hoja.mjs capturas/$P$2.jpg $3 $4 $5 $C $W n=524288 2>&1 | cut -c1-1500; }
una(){ case $2 in a) h $1 a 1 61 2.6;; b) h $1 b 62 188 5.4;; c) h $1 c 188 284 4.1;; d) h $1 d 284 450 7;; e) h $1 e 450 536 3.6;; f) h $1 f 536 720 7.8;; g) h $1 g 720 842 5.2;; i) h $1 i 842 1032 7.9;; esac; }
[ $# = 0 ] && set -- a b c d e f g i
while [ $# -gt 0 ]; do una 10361 $1 & [ -n "$2" ] && una 10362 $2 & [ -n "$3" ] && una 10363 $3 & wait; shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift; done; exit 0
