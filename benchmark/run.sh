#!/bin/sh
set -eu
mkdir -p /benchmark/results
cd /benchmark/results
N=${N:-5000}
C=${C:-20}
run() { ab -n "$N" -c "$C" "$2" > "$1.txt"; cat "$1.txt"; }
# Warm up all paths, including proxy cache.
for url in http://nginx/sample.html http://wsgi:8081/sample.html http://wsgi:8081/bench/dynamic/ http://nginx/bench/dynamic/ http://nginx/bench/cached/; do
    ab -n 100 -c 5 "$url" >/dev/null
 done
run 01-nginx-static http://nginx/sample.html
run 02-gunicorn-static http://wsgi:8081/sample.html
run 03-gunicorn-dynamic http://wsgi:8081/bench/dynamic/
run 04-nginx-proxy http://nginx/bench/dynamic/
run 05-nginx-cache http://nginx/bench/cached/
for file in 0*.txt; do
    awk '/Failed requests:/ {if ($3 != 0) exit 1} /Non-2xx responses:/ {if ($3 != 0) exit 1}' "$file"
done
awk '/Requests per second:/ {r[FILENAME]=$4} END {a=r["01-nginx-static.txt"]; b=r["03-gunicorn-dynamic.txt"]; c=r["04-nginx-proxy.txt"]; d=r["05-nginx-cache.txt"]; if (b<=0 || c<=0) exit 1; printf "nginx static / Gunicorn dynamic: %.2fx\nproxy cache / no cache: %.2fx\n",a/b,d/c}' 0*.txt > summary.txt
cat summary.txt
