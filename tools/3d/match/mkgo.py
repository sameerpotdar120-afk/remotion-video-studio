"""Write a launcher script with every argument shell-quoted (BG_PROFILE and WOUND_DEEP hold ';', which a hand-written
script ran as a command separator: twice the dials after it were silently dropped).
usage: python3 mkgo.py out.sh 'command prefix' [--env-file F.env] [--drop KEY ...] [KEY=VAL ...]
  --env-file: start from a render's .env (SKIN_MAPS dropped); --drop: remove keys; KEY=VAL: add or replace.
The script checks itself: it prints every KEY=VAL it passes, so a truncated value shows in the log."""
import sys, shlex

out, prefix, args = sys.argv[1], sys.argv[2], sys.argv[3:]
env, drop, added, i = {}, {'SKIN_MAPS'}, set(), 0
while i < len(args):
    a = args[i]
    if a == '--env-file':
        for kv in open(args[i + 1]).read().split():
            k, v = kv.split('=', 1); env[k] = v
        i += 2; continue
    if a == '--drop':
        i += 1
        while i < len(args) and '=' not in args[i] and not args[i].startswith('--'):
            drop.add(args[i]); i += 1
        continue
    k, v = a.split('=', 1); env[k] = v; i += 1
    added.add(k)   # an explicit KEY=VAL beats --drop of the same key (h1955 lost SUT_TIGHT=1.0 that way)
kv = ['%s=%s' % (k, v) for k, v in env.items() if k not in drop or k in added]
with open(out, 'w') as f:
    f.write('#!/bin/bash\ncd /home/user/remotion-video-studio\n')
    f.write('echo LAUNCH %s\n' % shlex.quote(' '.join(kv)))
    f.write(prefix + ' ' + ' '.join(shlex.quote(x) for x in kv) + '\n')
print(out, len(kv), 'values')
