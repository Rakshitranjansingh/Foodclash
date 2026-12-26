# Foodclash — Food Icon Generation Prompts

Use one master style prompt for every icon so the whole set matches.
Generate each food separately (one icon per image), then save as
`assets/icons/<food-id>.png` (512×512, transparent background).

## Master style prompt (paste before every food)

> Cute 3D mobile game icon of **[FOOD NAME]**, an Indian dish, served on a
> small round steel plate, viewed from a slightly high front angle,
> centered, filling 85% of the frame, glossy clay-render style like Candy
> Crush game assets, bright saturated colours, soft studio lighting, gentle
> drop shadow under the plate, plain transparent background, no text, no
> hands, no people, no extra objects, single dish only, square 1:1.

For drinks, replace "served on a small round steel plate" with
"served in a traditional Indian glass / kulhad / steel tumbler".

## Consistency rules

- Same plate, same angle, same lighting for every icon.
- If a result looks off-style, regenerate that one only; never change the
  master prompt mid-set.
- Export PNG with transparency, 512×512. In-game they render at ~40–90px,
  so the dish must read clearly at small size: bold shapes, no tiny garnish.
- File name = food id in `index.html` (e.g. `vadapav.png`, `litti.png`).

## Foods by state (including rare/local specials)

### Punjab
paratha (aloo paratha with butter), chole, lassi (sweet, in tall glass),
paneer (paneer tikka), rajma, kulfi, **sarson da saag with makki di roti**,
**amritsari kulcha**, **pinni** (sweet).

### Maharashtra
vada pav, poha, misal pav, pav bhaji, **puran poli**, **sabudana khichdi**,
**solkadhi** (pink kokum drink), **modak**, **thalipeeth**.

### Tamil Nadu
idli, dosa (masala dosa), pongal, **filter coffee** (davara tumbler),
**medu vada**, **sambar rice**, **banana leaf meal**, **jigarthanda**
(cold drink), **paniyaram**.

### West Bengal
rosogolla, **mishti doi** (clay pot), **luchi with alur dom**,
**macher jhol** (fish curry), **kosha mangsho**, **sandesh**,
**ghugni**, **aam pora sharbat** (raw mango drink).

### Gujarat
dhokla, thepla, khichdi, **fafda with jalebi**, **undhiyu**,
**handvo**, **shrikhand**, **chaas** (buttermilk), **mohanthal**.

### Rajasthan
dal bati, kachori (pyaaz kachori), **gatte ki sabzi**, **ker sangri**,
**laal maas**, **mirchi bada**, **ghevar**, **bajra khichdi**.

### Kerala
appam, **puttu with kadala curry**, **malabar biryani**, **fish moilee**,
**sadhya on banana leaf**, **tender coconut**, **nannari sarbath**,
**pazham pori** (banana fritters).

### Uttar Pradesh
samosa, jalebi, **bedmi puri with aloo sabzi**, **tunday kebab**,
**lucknowi biryani**, **malaiyo** (winter foam dessert), **thandai**,
**baati chokha** (eastern UP).

### Bihar
litti chokha, thekua, **sattu paratha**, **dal pitha**, **khaja**,
**balushahi**, **sattu sharbat**, **chura dahi**.

### Karnataka
idli (thatte idli), dosa (benne dosa), **bisi bele bath**,
**mangalore buns**, **neer dosa**, **ragi mudde**, **mysore pak**,
**filter coffee**, **golibaje**.

## Drinks

### Non-alcoholic
masala chai (kulhad), filter coffee, sweet lassi, chaas, solkadhi,
aam panna, jaljeera, tender coconut, sugarcane juice, thandai,
nannari sarbath, jigarthanda, sattu sharbat, kokum sharbat, rose milk.

### Locally made alcoholic (traditional, state-linked)
- **Feni** (Goa — cashew feni, clay pot / bottle)
- **Toddy / Kallu** (Kerala — palm toddy in earthen pot)
- **Mahua** (Madhya Pradesh / Chhattisgarh / Jharkhand — mahua flowers + pot)
- **Handia** (Jharkhand / Odisha — rice beer in leaf cup)
- **Chhang** (Himachal / Ladakh — barley drink in wooden cup)
- **Apong** (Assam — rice beer)
- **Zutho** (Nagaland — rice beer)
- **Urrak** (Goa — seasonal cashew drink)

> Note: adding alcohol icons can affect app-store age ratings
> (Amazon/Google may rate the game 17+/adults for alcohol references).
> Keep them as a separate optional set; the main game stays family-friendly.
> Prompt addition for these: "traditional earthen pot, rustic village
> style, no brand labels, no people drinking".

## After generating

Drop the PNGs into `assets/icons/` in the repo. The game will load
`<img src="assets/icons/<id>.png">` and fall back to the emoji if a file
is missing, so icons can be added one state at a time.
