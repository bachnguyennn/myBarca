"""Build a deterministic, privacy-safe static replay of match 3773585."""
import hashlib
import json
import math
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / 'data/raw'
MATCH = 3773585
GOAL = 'c0775c6f-f4e7-4829-bd36-acb2ff82811b'


def source(key, folder):
    path = RAW / (key + '.json')
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        url = f'https://raw.githubusercontent.com/hudl/open-data/master/data/{folder}/{MATCH}.json'
        with urllib.request.urlopen(url, timeout=60) as response:
            data = response.read()
        json.loads(data)
        path.write_bytes(data)
    data = path.read_bytes()
    return json.loads(data), hashlib.sha256(data).hexdigest()


def orient(point, barca):
    x, y = point[:2]
    return [x, y] if barca else [120-x, 80-y]


def cell(x, y):
    if 0 <= x <= 120 and 0 <= y <= 80:
        return min(int(x//10), 11) + 12 * min(int(y//10), 7)
    return None


def inside(x, y, polygon):
    odd = False
    for (a,b),(c,d) in zip(polygon, polygon[1:]+polygon[:1]):
        if (b > y) != (d > y) and x < a + (y-b)*(c-a)/(d-b):
            odd = not odd
    return odd


def density(frame, barca):
    area = frame['visible_area']
    poly = [orient(area[i:i+2], barca) for i in range(0,len(area),2)]
    counts = {}
    positions = []
    outside = 0
    for p in frame['freeze_frame']:
        x, y = orient(p['location'], barca)
        zone = cell(x, y)
        if zone is None:
            outside += 1
            continue
        side = int(p['teammate'] != barca)
        counts.setdefault(zone, [0,0])[side] += 1
        positions.append([zone, round(x, 2), round(y, 2), side])
    # Camera footprints are convex. Nudge boundary corners inwards.
    covered = []
    for zone in range(96):
        if all(inside(zone%12*10+dx, zone//12*10+dy, poly)
               for dx in (0.0001,9.9999) for dy in (0.0001,9.9999)):
            covered.append(zone)
    if sum(map(sum, counts.values()))+outside != len(frame['freeze_frame']):
        raise ValueError('Player count mismatch')
    return dict(points=positions, z=[[k,*v] for k,v in sorted(counts.items())], full=covered,
                poly=[[round(x,2),round(y,2)] for x,y in poly], outside=outside)


def build(events, frames):
    lookup = {f['event_uuid']:f for f in frames}
    ids = {e['id'] for e in events}
    if len(lookup)!=len(frames) or len(ids)!=len(events) or not lookup.keys() <= ids:
        raise ValueError('Duplicate or unmatched IDs')
    rows, scores = [], [0,0]
    for e in events:
        home = e['team']['name']=='Barcelona'
        kind = e['type']['name']
        details = e.get(kind.lower(),{})
        goal = kind=='Shot' and details['outcome']['name']=='Goal'
        if goal:
            scores[int(not home)] += 1
        if 'player' not in e or 'location' not in e:
            continue
        h,m,s = e['timestamp'].split(':')
        ms = (int(h)*60+int(m))*60000+round(float(s)*1000)
        row = dict(id=e['id'], i=e['index'], t=ms, half=e['period'], team=int(not home),
                   player=e['player']['name'], kind=kind.replace('Ball Receipt*','Receipt'),
                   at=orient(e['location'],home), score=list(scores), goal=goal)
        if 'end_location' in details:
            row['end']=orient(details['end_location'], home)
        if e['id'] in lookup:
            row.update(density(lookup[e['id']],home))
        rows.append(row)
    rows.sort(key=lambda a:(a['half'],a['t'],a['i']))
    shot=next(r for r in rows if r['id']==GOAL)
    if scores!=[1,3] or [47,1,3] not in shot['z'] or shot['t']!=478172:
        raise ValueError('Score or reference shot changed')
    return rows


if __name__=='__main__':
    events, eh = source('events','events')
    frames, fh = source('frames','three-sixty')
    rows = build(events,frames)
    report = dict(match=MATCH, events=len(events), frames=len(frames), eventsHash=eh,
                  framesHash=fh, offPitch=sum(r.get('outside',0) for r in rows),
                  linked=sum('z' in r for r in rows), actions=len(rows))
    print(report)
    target=ROOT/'public/replay.json'
    target.parent.mkdir(exist_ok=True)
    temp=target.with_suffix('.tmp')
    temp.write_text(json.dumps(dict(report=report, rows=rows),separators=(',',':')))
    temp.replace(target)
