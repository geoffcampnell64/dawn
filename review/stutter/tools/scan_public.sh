#!/bin/bash
# framediff every used public clip (list in $1) into review/stutter/data/public/<path with / -> __>.npz
cd /home/user/Dawn/motion/public
while read f; do o=/home/user/Dawn/review/stutter/data/public/$(echo "$f" | tr / _ ).npz
  [ -s "$o" ] || python3 -I /home/user/Dawn/review/stutter/tools/framediff.py "$f" "$o" < /dev/null > /dev/null 2>&1 || echo "FAIL $f"
done < "$1"; echo scan done
