"""Bake the Bloomington OSM extracts into a frontage survey and motor access tags.

Run from the project root with Python 3, shapely >= 2 and pyproj. Inputs are
the same four map.json responses (assets/campus/-86*.json in bbox order)
that supplied public/campus.json. No live requests or image data.
"""
import json
import math
from collections import Counter, defaultdict
from pathlib import Path

import shapely as geo
from pyproj import Transformer

campus = json.loads(Path("public/campus.json").read_bytes())
roads = campus["roads"]
ways, nodes = {}, {}
for path in sorted(Path("assets/campus").glob("-86*.json")):
    for item in json.loads(path.read_bytes())["elements"]:
        if item["type"] == "node":
            nodes[item["id"]] = item
        elif item["type"] == "way":
            ways[item["id"]] = item

project = Transformer.from_crs(4326, 26916, always_xy=True)


def point(node):
    x, y = project.transform(node["lon"], node["lat"])
    return round(x-540896, 2), round(4335365-y, 2)


streets = []
for way in ways.values():
    t = way.get("tags", {})
    if t.get("highway") and "indoor" not in t and t.get("tunnel") != "yes":
        path = [n for n in way["nodes"] if n in nodes]
        if len(path) >= 2:
            streets.append((path, t))
if len(streets) != len(roads):
    raise ValueError("Use the four matching OSM extracts for public/campus.json")

links, connections = [], Counter()
eligible = {"trunk", "primary", "secondary", "tertiary", "unclassified", "residential",
            "trunk_link", "secondary_link", "primary_link", "living_street", "service"}
for i, (path,t) in enumerate(streets):
    r = roads[i]
    assert r["type"] == t["highway"] and r["name"] == t.get("name","")
    assert list(point(nodes[path[0]])) == r["p"][0] and len(path)==len(r["p"])
    if r["type"] not in eligible:
        continue
    access = next((t[k] for k in ["motorcar","motor_vehicle","vehicle","access"] if k in t),"yes")
    if access not in ["yes","permissive","designated","destination"]:
        continue
    if r["type"]=="service" and t.get("service","") not in ["alley",""]:
        continue
    one = {"yes":1,"1":1,"true":1,"-1":-1}.get(t.get("oneway"),0)
    marked = []
    for j,n in enumerate(path):
        s = nodes[n].get("tags", {})
        if s.get("barrier") in ["bollard","gate","block","lift_gate","chain","jersey_barrier"]:
            break
        if s.get("highway") in ["traffic_signals","stop","give_way"]:
            marked.append([j,2 if s["highway"]=="traffic_signals" else 1])
    else:
        links.append([i,one,marked])
        connections.update(set(path))

# Do not generate autonomous traffic into cul-de-sac service yards or the
# parking circulation network. Residential dead ends still get local traffic.
def through(i):
    path=streets[i][0]
    return roads[i]["type"]!="service" or (connections[path[0]]>1 and connections[path[-1]]>1)

links=[row for row in links if through(row[0])]
print("Motor ways", Counter(roads[i]["type"] for i,_,_ in links))
lines = [geo.LineString(r["p"]) for r in roads]
road_ids = [i for i,_,_ in links if roads[i]["type"]!="service"]
roads_index = geo.STRtree([lines[i] for i in road_ids])
paths = [i for i,r in enumerate(roads) if r["type"] in ("footway","path","steps")]
paths_index = geo.STRtree([lines[i] for i in paths])

# Attach public venue names only when a tagged business point is inside that
# exact footprint. No guessing a business by proximity or labelling homes by owner.
entries, signs = [], []
for n in nodes.values():
    t=n.get("tags",{})
    if t.get("entrance") in ("main","yes","public","shop"):
        entries.append(geo.Point(point(n)))
    if t.get("name") and (t.get("shop") or t.get("amenity") in (
            "restaurant","bar","cafe","pub","fast_food","ice_cream","bank","pharmacy","cinema","theatre")):
        signs.append((geo.Point(point(n)),t["name"]))
entry_index=geo.STRtree(entries)
sign_index=geo.STRtree([p for p,_ in signs])
polygons=[geo.Polygon(b["p"],b.get("holes")).buffer(0) for b in campus["buildings"]]
structures=geo.STRtree(polygons)


def unit(x,z):
    d=math.hypot(x,z) or .01
    return x/d,z/d


def frontage(index,b):
    poly=polygons[index]
    ring=list(map(tuple,b["p"]))
    # loadWorld removes the outdoor stair projection from the College facade.
    if (-708.54,132.48) in ring:
        ring=[p for p in ring if p[0]>-706]
    if ring[-1]==ring[0]: ring.pop()
    # Match the renderer's outward normal convention in east/south coordinates.
    ring=[p for i,p in enumerate(ring) if not i or p!=ring[i-1]]
    if geo.is_ccw(geo.LinearRing(ring)): ring.reverse()
    center=poly.representative_point()
    nearby=[entries[i] for i in entry_index.query(poly.boundary,predicate="dwithin",distance=1.6)]
    shops=sorted(set(signs[i][1] for i in sign_index.query(poly,predicate="covers")))
    options=[]
    candidates=[road_ids[i] for i in roads_index.query(poly,predicate="dwithin",distance=82)]
    if not candidates: candidates=[road_ids[roads_index.nearest(center)]]
    foot=[paths[i] for i in paths_index.query(poly,predicate="dwithin",distance=20)]
    # Reuse the nearest road/path projection for each elevation, penalizing
    # party walls and those facing away from a street or approach walk.
    for j, (a,c) in enumerate(zip(ring,ring[1:]+ring[:1])):
        length=math.dist(a,c)
        if length<1.25: continue
        mid=geo.Point((a[0]+c[0])/2,(a[1]+c[1])/2)
        nx,nz=unit(a[1]-c[1],c[0]-a[0])
        wall=geo.LineString([a,c])
        door=min(nearby,key=wall.distance,default=None)
        mapped=door is not None and wall.distance(door)<1.15
        portion=wall.project(door,normalized=True) if mapped else .5
        u=wall.interpolate(min(.88,max(.12,portion)),normalized=True)
        def facing(ids):
            best=(1e6,-1)
            if ids:
                for k in ids:
                    l=lines[k]
                    pos=l.interpolate(l.project(mid))
                    dx,dz=pos.x-mid.x,pos.y-mid.y
                    distance=math.hypot(dx,dz)
                    dot=(dx*nx+dz*nz)/max(.01,distance)
                    score=distance+(1-dot)*19+max(0,.27-dot)*33
                    if score<best[0]: best=(score,k)
            return best
        street,rid=facing(candidates)
        walk,_=facing(foot)
        reach=geo.LineString([(u.x+nx*.35,u.y+nz*.35),(u.x+nx*3.6,u.y+nz*3.6)])
        blocked=len(structures.query(reach,predicate="intersects"))>0
        cost=min(street,walk+10)+min(street,100)*.21-min(length,21)*.61
        cost+=(110 if blocked else 0)+(48 if length<3.35 else 0)-(90 if mapped else 0)
        options.append((cost,j,round(100*portion),rid,int(mapped),int(not blocked)))
    if not options:
        return [-1,50,0,-1,0,0,""]
    _,edge,ratio,road,mapped,clear=min(options)
    kind=b["type"]
    # 0 accessory, 1 house, 2 commercial, 3 institutional, 4 apartments, 5 workshop.
    area=poly.area
    if kind in ("garage","garages","shed","roof","carport","storage_tank","utility") or area<38:
        style=0
    elif kind in ("house","detached","semidetached_house","terrace","residential"):
        style=1
    elif kind in ("apartments","dormitory"):
        style=4
    elif kind in ("commercial","retail") or shops:
        style=2
    elif kind in ("industrial","warehouse","parking","transportation"):
        style=5
    elif b.get("code") or kind not in ("yes","building"):
        style=3
    elif area<235 and (b.get("h",6)<10) and roads[road]["type"] in ("residential","unclassified","tertiary"):
        style=1
    elif center.x < -100 and abs(center.y) < 500 and area>95:
        style=2
    else:
        style=3 if area>420 else 4
    label=""
    if style in (2,3,4,5):
        label=(shops[0] if style==2 and len(shops)==1 else b.get("name","")).strip()
        if len(label)>44 or label[0:1].isdigit(): label=""
    return [edge,ratio,style,road,mapped,clear,label]


fronts=[frontage(i,b) for i,b in enumerate(campus["buildings"])]
print("Frontages",len(fronts),Counter(f[2] for f in fronts),"entrances",sum(f[4] for f in fronts),
      "labels",sum(bool(f[6]) for f in fronts))
data={"version":1,"ways":len(roads),"links":links,"fronts":fronts}
Path("public/streets.json").write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
