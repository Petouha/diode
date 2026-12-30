#!/usr/bin/env bash
# Opens each page of the catalogue in the emulator and takes a screenshot, dark then light.
set -euo pipefail
apk=$1
out=$2
app=com.petouha.diode.catalogue
mkdir -p "$out"
adb install -r "$apk"
# The emulator's launcher often crashes at startup, and its message used to cover the screenshots.
adb shell settings put global hide_error_dialogs 1
adb shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null
# Right after startup, the system is overloaded and kills apps that are slow to respond.
for _ in $(seq 1 45); do
  load=$(adb shell cat /proc/loadavg | cut -d. -f1)
  [ "$load" -lt 4 ] && break
  sleep 2
done
# Frozen status bar, so that two screenshots can be compared.
adb shell settings put global sysui_demo_allowed 1
adb shell am broadcast -a com.android.systemui.demo -e command enter >/dev/null
adb shell am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0930 >/dev/null
adb shell am broadcast -a com.android.systemui.demo -e command notifications -e visible false >/dev/null

# The emulator has no graphics card: a frame can take several seconds to show up.
# So wait for two identical screenshots, large enough not to be an empty screen.
shoot() {
  local file=$1 before="" now="" i
  for i in $(seq 1 25); do
    adb exec-out screencap -p >"$file"
    now=$(md5sum <"$file")
    if [ "$now" = "$before" ] && [ "$(stat -c %s "$file")" -gt 30000 ] &&
      adb shell dumpsys activity activities | grep -q "ResumedActivity.*$app"; then return 0; fi
    before=$now
    sleep 1
  done
  echo "empty or unstable screen: $file" >&2
  adb logcat -d >"$out/logcat.txt"
  return 1
}
open_page() { adb shell am start -W -n "$app/.MainActivity" --es page "$1" --ez light "$2" >/dev/null; sleep 1; }

open_page battery false
shoot "$out/warmup.png" && rm "$out/warmup.png"
for light in false true; do
  theme=$([ "$light" = true ] && echo light || echo dark)
  for page in battery timer player expense tiles controls inputs pickers time panels measures budget; do
    open_page "$page" "$light"
    shoot "$out/$theme-$page.png"
  done
  adb shell input swipe 540 1700 540 400 600
  sleep 2
  shoot "$out/$theme-budget-bottom.png"
done
adb logcat -d >"$out/logcat.txt"
