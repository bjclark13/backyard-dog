class_name YardPainter
extends RefCounted

const GRASS_LOOK := {
	SPRING = ["5aa83c", "4a9430", "7cc850"], SUMMER = ["6aa834", "5a9a2c", "c8d050"],
	FALL = ["7a9a3a", "6a8a30", "e0902a"], WINTER = ["e8eef3", "cfdae3", "ffffff"], CLASSIC = ["5aa83c", "4a9430", "7cc850"],
}
const CANOPY_LOOK := {
	SPRING = ["24592a", "2e6b2e", "3f8a3a", "5aa83c"], SUMMER = ["1e4f24", "24592a", "2e6b2e", "4a9430"],
	FALL = ["8a3418", "b8541e", "d8802a", "f0c040"], WINTER = ["5a3a1e", "5a3a1e", "7a5030", "ffffff"],
	CLASSIC = ["24592a", "2e6b2e", "3f8a3a", "5aa83c"],
}
const T := Config.TILE
const EVERGREEN := Vector2i(Config.COLS - 1, 1)
const PINE_TIERS := [[0, 6, 3], [4, 7, 5], [9, 8, 7], [15, 9, 8]]
const BIG_TREE := Vector2i(40, 128)
const BIG_TRUNK_Y := 120

var yard := ImageTexture.new()
var overlay: Texture2D
var canopy: Texture2D

var img := Image.create_empty(Config.W, Config.YARD_H, false, Image.FORMAT_RGBA8)
var painted: Array = []
var season := ""
var winter := false


func _init() -> void:
	yard.set_image(img)


func refresh(world: World) -> void:
	if season != world.season():
		season = world.season()
		winter = world.is_winter()
		painted = range(Config.ROWS).map(func(_r): return Array(" ".repeat(Config.COLS).split("")))
		paint_overlay()
		paint_canopy()
	for r in Config.ROWS:
		for c in Config.COLS:
			if painted[r][c] != world.tiles[r][c]:
				painted[r][c] = world.tiles[r][c]
				paint_tile(painted[r][c], c, r)
	yard.update(img)
	world.tiles_changed = false


func px(x: float, y: float, w: int, h: int, color: String) -> void:
	img.fill_rect(Rect2i(roundi(x), roundi(y), w, h), Color(color))


func blob(cx: int, cy: int, r: int, color: String) -> void:
	for y in range(-r, r + 1):
		var half := 0
		while (half + 1) * (half + 1) + y * y <= r * r + r:
			half += 1
		px(cx - half, cy + y, half * 2 + 1, 1, color)


func speckle(a: int, b: int, c := 0, d := 0) -> int:
	var h := 2166136261
	for n in [a, b, c, d]:
		h = ((h ^ (n & 0xFFFFFFFF)) * 16777619) & 0xFFFFFFFF
	return h


func at(c: int, r: int) -> String:
	if c < 0 or r < 0 or c >= Config.COLS or r >= Config.ROWS:
		return ""
	return Config.MAP[r][c]


func paint_tile(ch: String, c: int, r: int) -> void:
	var x := c * T
	var y := r * T
	if winter and ch in "PLMsx":
		ch = "soil"
	match ch:
		".", "q": grass(x, y, c, r)
		"F": fence(x, y)
		"V": side_fence(x, y, c, r)
		"G": gate(x, y, at(c - 1, r) != "G")
		"T":
			grass(x, y, c, r)
			px(x + 6, y + 4, 4, 12, "6b4423")
		"B": lilac(x, y, c, r)
		"b": broken_lilac(x, y, c, r)
		"h", "f": hole(x, y, c, r, ch == "f")
		"e": seedling(x, y, c, r)
		"g": sunflower(x, y, c, r)
		"P": flowers(x, y, c, r)
		"L": lettuce(x, y, c, r)
		"M": tomatoes(x, y, c, r)
		"soil": soil(x, y, c, r)
		"x": trampled(x, y, c, r)
		"s": regrowing(x, y, c, r)
		"u":
			soil(x, y, c, r, "5e3a1e")
			blob(x + 8, y + 9, 4, "3d2410")
			blob(x + 8, y + 9, 3, "2a180a")
		"l", "w": worn(x, y, c, r, ch == "w")
		"y", "z": pee_spot(x, y, c, r, ch == "z")
		"K": deck(x, y, c, r)
		"R": grill(x, y, c, r)
		"H": house(x, y, c, r)
		"D": door(x, y, c, r, at(c - 1, r) != "D")
		"W": window(x, y, c, r, at(c - 1, r) != "W")
		"N": neighbor_house(x, y, r)
		"O": neighbor_door(x, y, at(c, r - 1) != "O")
	if winter and ch not in "HWD":
		for i in 7:
			var h := speckle(c, r, i, 23)
			px(x + h % 15, y + (h >> 4) % 15, 2, 1, "ffffff")


func grass(x: int, y: int, c: int, r: int) -> void:
	var look: Array = GRASS_LOOK[season]
	px(x, y, T, T, look[0])
	for i in 8:
		var h := speckle(c, r, i)
		px(x + h % 16, y + (h >> 5) % 15, 1, 2, look[1] if i % 3 else look[2])


func soil(x: int, y: int, c: int, r: int, base := "7a4e2a") -> void:
	px(x, y, T, T, base)
	for i in 6:
		var h := speckle(c, r, i, 7)
		px(x + h % 15, y + (h >> 4) % 16, 2, 1, "5e3a1e")


func fence(x: int, y: int) -> void:
	px(x, y, T, T, "9b6a3a")
	for i in range(0, 16, 4):
		px(x + i, y, 1, T, "6b4423")
	px(x, y + 4, T, 2, "7a5030")
	px(x, y + 11, T, 2, "7a5030")


func side_fence(x: int, y: int, c: int, r: int) -> void:
	grass(x, y, c, r)
	px(x + 4, y, 8, T, "9b6a3a")
	for i in range(0, 16, 4):
		px(x + 4, y + i, 8, 1, "6b4423")
	px(x + 5, y, 2, T, "7a5030")
	px(x + 9, y, 2, T, "7a5030")


func gate(x: int, y: int, left: bool) -> void:
	px(x, y, T, T, "c08850")
	for i in 16:
		px(x + i, y + (i if left else 15 - i), 1, 1, "6b4423")
	px(x, y, T, 1, "6b4423")
	px(x + (0 if left else 15), y, 1, T, "6b4423")


func lilac(x: int, y: int, c: int, r: int) -> void:
	grass(x, y, c, r)
	if winter:
		bare_branches(x + 8, y + 14, 5)
		return
	blob(x + 8, y + 9, 7, "2f6e34")
	blob(x + 6, y + 7, 4, "3f8a3a")
	for l in [[4, 4], [10, 3], [13, 8], [5, 11], [10, 12]]:
		var tall := speckle(c, r, l[0]) % 2
		px(x + l[0] - 1, y + l[1] - tall, 3, 3 + tall, "9a6fc8")
		px(x + l[0], y + l[1] - 1 - tall, 1, 1, "c9a8ec")
		px(x + l[0] - 1, y + l[1] + 2, 1, 1, "7a4fa8")


func broken_lilac(x: int, y: int, c: int, r: int) -> void:
	grass(x, y, c, r)
	blob(x + 8, y + 12, 3, "2f6e34")
	blob(x + 5, y + 12, 3, "4a7a3a")
	for l in [[3, 14], [8, 9], [12, 13], [6, 4]]:
		px(x + l[0], y + l[1], 2, 1, "9a6fc8")
	px(x + 10, y + 6, 1, 1, "c9a8ec")


func hole(x: int, y: int, c: int, r: int, fertilized: bool) -> void:
	grass(x, y, c, r)
	blob(x + 8, y + 9, 4, "6b4423")
	blob(x + 8, y + 9, 3, "2a180a")
	if fertilized:
		px(x + 6, y + 8, 3, 2, "7a4a1e")
		px(x + 9, y + 10, 2, 1, "7a4a1e")


func seedling(x: int, y: int, c: int, r: int) -> void:
	grass(x, y, c, r)
	blob(x + 8, y + 11, 4, "6b4423")
	px(x + 7, y + 5, 2, 6, "3f9a40")
	px(x + 4, y + 5, 3, 2, "5cb85c")
	px(x + 9, y + 3, 3, 2, "5cb85c")


func sunflower(x: int, y: int, c: int, r: int) -> void:
	grass(x, y, c, r)
	px(x + 7, y + 6, 2, 10, "3f9a40")
	px(x + 3, y + 10, 4, 2, "5cb85c")
	px(x + 9, y + 8, 4, 2, "5cb85c")
	blob(x + 8, y + 4, 4, "ffd23f")
	blob(x + 8, y + 4, 2, "7a4a1e")


func flowers(x: int, y: int, c: int, r: int) -> void:
	soil(x, y, c, r)
	blob(x + 5, y + 5, 4, "2f8a3a")
	blob(x + 11, y + 11, 4, "2f8a3a")
	blob(x + 4, y + 4, 1, "4cb050")
	var petal := "ff8fc8" if speckle(c, r) % 2 else "ffe14d"
	px(x + 3, y + 2, 2, 2, petal)
	px(x + 7, y + 6, 1, 1, petal)
	px(x + 12, y + 9, 2, 2, petal)


func lettuce(x: int, y: int, c: int, r: int) -> void:
	soil(x, y, c, r)
	for at_px in [5, 11]:
		blob(x + at_px, y + at_px, 4, "5cb85c")
		blob(x + at_px, y + at_px, 2, "9be37a")
		px(x + at_px - 1, y + at_px - 1, 2, 2, "d4f7a8")


func tomatoes(x: int, y: int, c: int, r: int) -> void:
	soil(x, y, c, r)
	px(x + 7, y + 1, 2, 14, "c8a070")
	blob(x + 8, y + 8, 6, "2f7a30")
	blob(x + 6, y + 6, 3, "3f9a40")
	for t in [[3, 8], [10, 4], [9, 11], [4, 12]]:
		if speckle(c, r, t[0]) % 4:
			px(x + t[0], y + t[1], 3, 3, "e53935")
			px(x + t[0], y + t[1], 1, 1, "ff9a8a")


func trampled(x: int, y: int, c: int, r: int) -> void:
	soil(x, y, c, r, "5e3a1e")
	for i in 5:
		var h := speckle(c, r, i, 3)
		px(x + h % 14, y + (h >> 4) % 14, 2, 1, "2f8a3a" if i % 2 else "8a5a2b")


func regrowing(x: int, y: int, c: int, r: int) -> void:
	soil(x, y, c, r)
	for s in [[3, 4], [10, 3], [6, 10], [12, 11]]:
		px(x + s[0], y + s[1], 1, 3, "4cb050")
		px(x + s[0] - 1, y + s[1], 1, 1, "7cc850")
		px(x + s[0] + 1, y + s[1], 1, 1, "7cc850")


func worn(x: int, y: int, c: int, r: int, mud: bool) -> void:
	if not mud:
		px(x, y, T, T, "8aa846")
		for i in 6:
			var h := speckle(c, r, i, 11)
			px(x + h % 15, y + (h >> 4) % 15, 2, 1, "a89a52" if i % 2 else "6e9a3a")
		return
	px(x, y, T, T, "7a5a32")
	for i in 5:
		var h := speckle(c, r, i, 13)
		px(x + h % 14, y + (h >> 4) % 14, 3, 2, "5e4224")
	for i in 3:
		var h := speckle(c, r, i, 17)
		px(x + h % 15, y + (h >> 4) % 14, 1, 2, "6e9a3a")


func pee_spot(x: int, y: int, c: int, r: int, dead: bool) -> void:
	grass(x, y, c, r)
	if not dead:
		blob(x + 8, y + 9, 4, "a8b048")
		blob(x + 7, y + 8, 2, "c0b858")
		return
	blob(x + 8, y + 9, 6, "c8b060")
	for i in 6:
		var h := speckle(c, r, i, 19)
		px(x + 3 + h % 10, y + 4 + (h >> 4) % 10, 1, 2, "a08840")


func deck(x: int, y: int, c: int, r: int) -> void:
	px(x, y, T, T, "b8814a")
	for i in range(3, 16, 4):
		px(x, y + i, T, 1, "8a5a2b")
	for row in 4:
		px(x + speckle(c, row) % 10 + 3, y + row * 4, 1, 3, "8a5a2b")
	if at(c, r - 1) not in "KR":
		px(x, y, T, 2, "6b4423")
		if c % 3 == 0:
			px(x + 6, y, 3, 4, "5a3a1e")
	if at(c - 1, r) not in "KR":
		px(x, y, 2, T, "6b4423")


func grill(x: int, y: int, c: int, r: int) -> void:
	deck(x, y, c, r)
	px(x + 3, y + 9, 2, 7, "2a2a30")
	px(x + 11, y + 9, 2, 7, "2a2a30")
	px(x + 1, y + 2, 14, 8, "2a2a30")
	px(x + 2, y + 3, 12, 1, "6a6a74")
	px(x + 2, y + 5, 12, 1, "6a6a74")
	px(x + 14, y + 4, 2, 2, "8a8a94")


func house(x: int, y: int, c: int, r: int) -> void:
	px(x, y, T, T, "9c7250")
	for row in 4:
		for bx in range(-4 if row % 2 else 0, 16, 8):
			var left := maxi(0, bx)
			var right := mini(16, bx + 7)
			px(x + left, y + row * 4, right - left, 3, "a8432c" if speckle(c, r, row, bx) % 3 else "923823")
	px(x, y, T, 2, "5a2a1a")


func door(x: int, y: int, c: int, r: int, left: bool) -> void:
	house(x, y, c, r)
	px(x + (3 if left else 0), y + 1, 13, 15, "4a2410")
	px(x + (4 if left else 0), y + 2, 12, 14, "7a3b1d")
	px(x + (12 if left else 2), y + 8, 2, 2, "ffe14d")


func window(x: int, y: int, c: int, r: int, left: bool) -> void:
	house(x, y, c, r)
	px(x + (3 if left else 0), y + 3, 13, 11, "e8e0d0")
	px(x + (4 if left else 0), y + 4, 11, 9, "bfe3ff")
	px(x + (15 if left else 0), y + 4, 1, 9, "e8e0d0")
	px(x + (2 if left else 0), y + 13, 14, 2, "5a2a1a")


func siding(x: int, y: int) -> void:
	px(x, y, T, T, "f4e4a8")
	for i in range(3, 16, 4):
		px(x, y + i, T, 1, "dccb88")


func neighbor_house(x: int, y: int, r: int) -> void:
	siding(x, y)
	if r == 2 or r == 8:
		px(x + 2, y + 2, 12, 11, "3a4a5a")
		px(x + 3, y + 3, 10, 9, "bfe3ff")
		px(x + 7, y + 3, 2, 9, "3a4a5a")


func neighbor_door(x: int, y: int, top: bool) -> void:
	siding(x, y)
	px(x + 2, y + (2 if top else 0), 12, 14 if top else 16, "5a1a14")
	px(x + 3, y + (3 if top else 0), 10, 13 if top else 16, "b03a2e")
	if not top:
		px(x + 10, y + 2, 2, 2, "ffe14d")


func bare_branches(x: int, y: int, size: int) -> void:
	for d in [Vector2(-1, -1), Vector2(1, -1), Vector2(-1, -0.4), Vector2(1, -0.5), Vector2(0, -1)]:
		for i in range(1, size + 1):
			px(x + d.x * i, y + d.y * i, 2, 2, "5a3a1e" if i < size / 2.0 else "7a5030")
		px(x + d.x * size, y + d.y * size - 1, 3, 1, "ffffff")


func paint_on(size: Vector2i, paint: Callable) -> Texture2D:
	var yard_img := img
	img = Image.create_empty(size.x, size.y, false, Image.FORMAT_RGBA8)
	paint.call()
	var texture := ImageTexture.create_from_image(img)
	img = yard_img
	return texture


func paint_overlay() -> void:
	overlay = paint_on(Vector2i(Config.W, Config.YARD_H), func():
		var look: Array = CANOPY_LOOK[season]
		for r in Config.ROWS:
			for c in Config.COLS:
				if at(c, r) == "T":
					small_tree(c, r, look)
		var base := Config.YARD_H - T
		px(BIG_TREE.x - 4, BIG_TRUNK_Y, 8, base - BIG_TRUNK_Y, "5a3a1e")
		px(BIG_TREE.x - 2, BIG_TRUNK_Y, 2, base - BIG_TRUNK_Y, "7a5030")
		px(BIG_TREE.x - 8, base - 3, 16, 3, "5a3a1e"))


func small_tree(c: int, r: int, look: Array) -> void:
	var x := c * T + 8
	var y := r * T + 2
	if Vector2i(c, r) == EVERGREEN:
		pine(x, 0)
	elif winter:
		bare_branches(x, y + 2, 7)
	else:
		blob(x, y, 9, look[1])
		blob(x - 2, y - 2, 5, look[2])
		blob(x - 3, y - 4, 2, look[3])


func pine(cx: int, top: int) -> void:
	for tier in PINE_TIERS:
		var y: int = top + tier[0]
		for i in tier[1]:
			var w := maxi(1, roundi(tier[2] * (i + 1.0) / tier[1]))
			px(cx - w, y + i, w * 2, 1, "ffffff" if winter and i == 0 else "163d1c" if i == tier[1] - 1 else "1f5a28")
		if winter:
			px(cx - tier[2], y + tier[1] - 2, 2, 1, "ffffff")


func paint_canopy() -> void:
	canopy = paint_on(Vector2i(64, 64), func():
		var look: Array = CANOPY_LOOK[season]
		if winter:
			bare_branches(32, 52, 16)
			bare_branches(24, 40, 9)
			bare_branches(41, 38, 9)
			return
		blob(32, 36, 22, look[0])
		blob(22, 30, 13, look[1])
		blob(41, 26, 12, look[1])
		blob(26, 24, 8, look[2])
		blob(23, 21, 3, look[3]))
