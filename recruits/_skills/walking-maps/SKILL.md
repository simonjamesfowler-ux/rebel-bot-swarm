---
name: walking-maps
description: "Plan and draw a route that people walk on foot, door by door or street by street: which side of the road each home is on, the order of the doors, sharing an area out fairly, free map data with its limits and credit lines, a paper map that reads in black and white, and how to check a route before anybody walks it."
---

# walking-maps

THE RULE: a stranger with a clipboard must be able to walk it, in the order given, without thinking. Every door once, none twice, no main road crossed in the middle.

## 1. Name the job first

| Job | In plain words | Method |
|---|---|---|
| **Every home** (leaflets, a first visit) | Walk both sides of every street once | Section 2. No clever solver needed |
| **Chosen homes only** (call-backs, bookings, collections) | Some doors on some streets, the rest passed by | Section 3 |

Walking every street at least once is the Chinese postman problem, and it can be solved exactly. Only some streets is the rural postman problem; a list of stops is the travelling salesman problem. Those two have no quick exact answer in general. At 40 to 150 doors a good simple method is enough: a route 3% shorter is worth nothing on the day.

## 2. Every home: keep the doors on one hand
Each side once means every street is walked twice, there and back. So a connected set of streets always closes into one loop.
1. Cut the streets at junctions. Give each door its street piece, its distance along it, and its side (section 4).
2. At each corner take the next street round, always turning the same way, so the doors stay on one hand all the way. At a dead end, cross and come back.
3. Start where people park or meet. The route ends where it began.
4. A main road is two separate pavements, joined only at a real crossing.
5. A road on the edge of the area: one side only, and the sheet says which.

One side at a time is the rule. Zig-zag pays only on a quiet street you walk through and do not come back along, where the gap between front doors on one side is wider than the road. Never on a busy road or a bend.

## 3. Chosen homes only
1. Put each door on the street map. Distance is walking distance, never a straight line.
2. Doors on the same side of the same street piece are one block, walked in order. Order the BLOCKS, not the doors.
3. Nearest next, then 2-opt (undo any place where the route crosses itself) until nothing improves. Try several starts and keep the shortest.
4. A library, if you want one: `networkx` `traveling_salesman_problem` takes a street map and a list of stops. Google OR-Tools does more, and says it does not always find the best route.
5. If more than about half the doors are wanted, walk the whole street and pass the others by (a rule of thumb: test it).
6. Doors to pass are drawn pale. A home that asked not to be called on is in no list, no route and no file.

## 4. Which street, which side
- A point on a map has no front door. The nearest road is often wrong: a corner house, a back lane, a garage court.
- Score each street within about 60 m: distance, plus a penalty if the line to it goes through another building, plus a penalty for a path or service road. Lowest wins. A corner house goes with its row when the scores are close.
- Side: the sign of the cross product of the street's direction and the line to the door. Turn it round when you walk the other way.
- When the second-best street is close, mark the door "not sure", count them and list them. Never hide them.
- Odd and even numbers are a check, never the method.
- Flats: one mark with the number of homes.

## 5. Sharing an area out fairly
- Share by TIME: talking plus walking. Work out the end time from sunset.
- A pair that calls together works one door at a time. Never plan two people on two doors as one pair.
- Use your own measured doors an hour. Until you have one, write "our estimate" beside the figure.
- Cut at main roads, railways, rivers and parks, never across them. Fair means every route within about 15% of the others in minutes.
- Rural lanes: with no pavement, walk facing the traffic, in single file, in daylight (the UK's Highway Code, rule 2). Where homes are far apart, drive between clusters.
- Put steps, steep hills and long drives on the sheet.

## 6. The map on paper
Work out the scale from the houses: front width in metres x 1000 / scale = millimetres on paper, and a door number needs about 4 mm (our own arithmetic). So terraces (5 m) need about 1:1,250, semis (9 m) 1:2,000, detached (15 m) 1:3,500. If it does not fit, use two maps. Never shrink the numbers.
- Leave out anything that does not help somebody find a door or stay safe.
- Street names along the street, never upside down. House numbers on the house's side of the line. No label covers another.
- Show the house number OR the place in the walk, not both. Arrows give the order. "Start", "finish" and "cross" are words as well as marks.
- A small north arrow and a scale bar (a copier shrinks the page).
- Every meaning has a second sign besides colour: filled or hollow, solid or dashed, a letter. Print it in grey and look.
- Numbers 7 pt or more, street names 8 pt bold, instructions 11 pt or more.
- On a phone: words 12 px or more, tap areas 40 px or more, and the next door is a big button.
- The map itself carries no name and no fact about a person: somebody will leave one on a wall.

## 7. Free map data (UK sources, plus OpenStreetMap anywhere)

| Data | Good for | Watch out |
|---|---|---|
| **OS Open UPRN** | A point for every address | A number and a position only: no address, no house number, no "this is a home". Includes sub-stations, garages, homes not yet built and homes knocked down |
| **OpenStreetMap** | Paths, steps, crossings, speed limits, building shapes, some house numbers | Drawn by volunteers: numbers and homes can be patchy. Compare with an official count |
| **OS Open Roads** | A clean road network | The middle of the road only. Not a walking network |
| **OS OpenMap Local** | A quiet background and road names | Made for 1:3,000 to 1:20,000, too coarse for a door map |
| **Code-Point Open** | Which postcode a street is in | One approximate point per postcode, never a door |
| **Census homes by small area** | The number to check your doors against | New estates are missing |

- Never fill in house numbers by guesswork. No number on the map: leave a space to write it in.
- Read each source's licence before you use it, and its robots.txt before any script fetches it.

Credit lines, on every map, paper too (put the year of the data in):
- OS OpenData: `Contains OS data © Crown copyright and database right [year]`
- Code-Point Open, add: `Contains Royal Mail data © Royal Mail copyright and database right [year]` and `Contains National Statistics data © Crown copyright and database right [year]`
- ONS boundaries and Census: `Source: Office for National Statistics licensed under the Open Government Licence v.3.0`
- OpenStreetMap (Open Database Licence): `© OpenStreetMap contributors`, linked to https://www.openstreetmap.org/copyright. On paper, print the address in full.
The licence file inside each download is the last word.

## 8. Prove the route before anybody walks it
By code, on every route, and each check must fail once on a planted fault:
1. The doors in all routes equal the doors in the area, less those left out, each with a reason.
2. No door in two routes.
3. No main road crossed mid-route, except at a crossing.
4. Every step is on the street map. Look hardest at any step over 150 m.
5. Walked length against twice the length of the streets walked. Far more means backtracking.
6. Where the map has real house numbers, odds and evens fall on opposite sides, or the exceptions are listed.
7. The count of homes against the Census, with the gap in per cent.
8. No label on another, nothing off the page. Print it in grey.
Then a person looks at every map, and one route is really walked before a hundred are made. Fix the code, not the sheet.

## 9. Learned the hard way
- Volunteer map data can miss a large share of the homes: take the count from the Census and the places from the map.
- One street spelt two ways ("St James Road", "St James' Road") becomes two streets. Compare names with the punctuation and capitals taken out.
- Match areas on their official code, never the name.
- Homes left out on purpose are counted. Left out in silence is the fault.
- Never renumber a sheet that somebody may be holding.

## Sources (read 25 December 2026)
- https://www.ordnancesurvey.co.uk/products/os-open-uprn (updated every six weeks) and the OS Open UPRN, Open Roads, OpenMap Local and Code-Point Open overviews on https://docs.os.uk
- https://www.openstreetmap.org/copyright and https://www.ons.gov.uk/methodology/geography/licences
- https://en.wikipedia.org/wiki/Chinese_postman_problem, https://en.wikipedia.org/wiki/Arc_routing, https://en.wikipedia.org/wiki/2-opt
- https://networkx.org/documentation/stable/ and https://developers.google.com/optimization/routing/tsp
- https://www.gov.uk/guidance/the-highway-code/rules-for-pedestrians-1-to-35
- OS on map text and layout: https://docs.os.uk/more-than-maps/geographic-data-visualisation/guide-to-cartography/text-on-maps
- WCAG 2.2, colour is never the only sign (1.4.1): https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html

Shipped with Recruits v1.0.8 (2026-11-30).
