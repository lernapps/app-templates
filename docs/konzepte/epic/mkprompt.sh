#!/bin/bash
# mkprompt.sh <issue> <repo> <titel>  -> prompt auf stdout
i=$1; r=$2; t=$3
if (( i<=1491 )); then st=5-6; elif (( i<=1500 )); then st=7-8; else st=9-10; fi
sed -e "s/{{ISSUE}}/$i/g" -e "s/{{REPO}}/$r/g" -e "s/{{TITEL}}/$t (Deutsch)/g" -e "s/{{STUFE}}/$st/g" -e "s/{{ORCH}}/session_016NmpwcJMpFJW8M895kY1eQ/g" "$(dirname "$0")/session-prompt-v2.md"
