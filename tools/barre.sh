# sh tools/barre.sh <test> <parts> <k...>: the parts named, three at a time (one Chrome each).
P=$1; N=$2; shift 2
while [ $# -gt 0 ]; do node tools/pruebas.mjs $P:$1/$N & [ -n "$2" ] && node tools/pruebas.mjs $P:$2/$N & [ -n "$3" ] && node tools/pruebas.mjs $P:$3/$N & wait; shift; [ $# -gt 0 ] && shift; [ $# -gt 0 ] && shift; done
