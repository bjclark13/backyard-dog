extends Node2D

const FONT := preload("res://fonts/PressStart2P-Regular.ttf")
const RED := Color("ff5a5a")
const YELLOW := Color("ffe14d")
const SEASON_COLORS := { SPRING = Color("8fd14f"), SUMMER = Color("ffe14d"), FALL = Color("e0902a"), WINTER = Color("bfe9ff") }
const LIGHT_COLORS := [Color("ff4a4a"), Color("4dc3ff"), Color("ffe14d"), Color("8fd14f"), Color("ff8fc8")]
const LIGHT_SPOTS := [
	[0, 2], [-2, 4], [1, 6], [-3, 9], [2, 9], [-2, 11], [1, 12], [4, 14], [-4, 14], [-6, 16],
	[5, 16], [0, 17], [-3, 18], [3, 19], [-5, 21], [1, 21], [5, 21], [-7, 23], [3, 23], [7, 23],
]
const TRACK_LOOK := {
	mud = [2, 2, Color("6b4423")], dog = [2, 2, Color("9aa8b4")], person = [2, 3, Color("8a98a8")],
	burglar = [2, 3, Color("7a8898")], critter = [1, 1, Color("a8b4c0")],
}

var world: World
var painter := YardPainter.new()


func _process(_delta: float) -> void:
	queue_redraw()


func _draw() -> void:
	if world.tiles_changed or painter.season != world.season():
		painter.refresh(world)
	draw_set_transform(Vector2(0, Config.HUD))
	draw_texture(painter.yard, Vector2.ZERO)
	draw_texture(painter.overlay, Vector2.ZERO)
	draw_things_on_ground()
	draw_actors()
	for p in world.particles:
		px(p.pos.x, p.pos.y, 2, 2, p.color)
	draw_texture(painter.canopy, YardPainter.BIG_TREE - Vector2i(32, 36))
	draw_weather()
	draw_night()
	draw_lights()
	for h in world.hearts:
		sprite("heart", h.pos)
	for v in world.unseen():
		draw_cue(v)
	for f in world.floats:
		centered(f.text, f.pos, Color(f.color, minf(1, f.t / 20.0)))
	draw_set_transform(Vector2.ZERO)
	draw_hud()
	if world.banner and (world.banner.t > 30 or (world.banner.t >> 2) % 2):
		draw_banner(world.banner.text)


func px(x: float, y: float, w: float, h: float, color: Color) -> void:
	draw_rect(Rect2(roundf(x), roundf(y), w, h), color)


func blob(center: Vector2, r: int, color: Color) -> void:
	for y in range(-r, r + 1):
		var half := floori(sqrt(r * r + r - y * y))
		px(center.x - half, center.y + y, half * 2 + 1, 1, color)


func sprite(sprite_name: String, at: Vector2, facing_right := true, size := 2) -> void:
	var texture := Art.sprite(sprite_name, facing_right)
	draw_texture_rect(texture, Rect2(at.round(), texture.get_size() * size), false)


func shadow(x: float, y: float, w: int) -> void:
	px(x, y, w, 3, Color(0, 0, 0, 0.25))


func text(string: String, at: Vector2, color := Color.WHITE) -> void:
	var baseline := at.round() + Vector2(0, 8)
	draw_string(FONT, baseline + Vector2.ONE, string, HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color(0, 0, 0, color.a))
	draw_string(FONT, baseline, string, HORIZONTAL_ALIGNMENT_LEFT, -1, 8, color)


func centered(string: String, at: Vector2, color := Color.WHITE) -> void:
	var w := string.length() * 8
	text(string, Vector2(clampf(at.x - w / 2.0, 1, Config.W - w - 2), at.y), color)


func right_aligned(string: String, at: Vector2, color := Color.WHITE) -> void:
	text(string, at - Vector2(string.length() * 8, 0), color)


func draw_things_on_ground() -> void:
	for t in world.tracks:
		var look: Array = TRACK_LOOK[t.kind]
		px(t.pos.x, t.pos.y, look[0], look[1], Color(look[2], minf(1, t.t / 600.0) * 0.8))
	for p in world.packages:
		draw_package(p)
	for m in world.puddles:
		var fade := 0.55 * minf(1, m.t / 600.0)
		blob(m.pos, 5, Color(Color("f0e060"), fade))
		px(m.pos.x - 2, m.pos.y - 2, 2, 1, Color(Color("fff8b0"), fade))
	for m in world.poops:
		sprite("poop", m.pos - Vector2(6, 8))
		var t: float = world.tick + m.pos.x
		px(m.pos.x + sin(t / 9) * 6, m.pos.y - 12 + cos(t / 7) * 3, 1, 1, Color("121218"))
	for d in world.dogs:
		for b in d.dream_bones:
			px(b.x - 6, b.y + 5, 12, 2, Color(0, 0, 0, 0.2))
			sprite("bone", b - Vector2(8, 4 - roundi(sin(world.tick / 20.0 + b.x))))
	draw_water_bowl()
	draw_food_bowl()
	if world.burger:
		sprite("burger", Config.BURGER - Vector2(6, 10))


func draw_package(p: Dictionary) -> void:
	var look := ["7a1414", "d42a2a", "ffe14d"] if p.gift else ["8a5a2b", "c8945a", "e8d8b0"]
	px(p.pos.x, p.pos.y, 12, 9, Color(look[0]))
	px(p.pos.x + 1, p.pos.y + 1, 10, 7, Color(look[1]))
	px(p.pos.x + 5, p.pos.y + 1, 2, 7, Color(look[2]))
	if p.gift:
		px(p.pos.x + 1, p.pos.y + 4, 10, 1, Color(look[2]))


func draw_water_bowl() -> void:
	var at := Config.BOWL
	var full := world.dogs.any(func(d): return d.water_refill <= 0)
	px(at.x - 8, at.y - 2, 16, 6, Color("6a7480"))
	px(at.x - 7, at.y - 3, 14, 2, Color("c8d0d8"))
	px(at.x - 6, at.y - 1, 12, 2, Color("4dc3ff") if full else Color("4a525c"))
	if full:
		px(at.x - 4, at.y - 1, 3, 1, Color("bfe9ff"))


func draw_food_bowl() -> void:
	var at := Config.FOOD_BOWL
	px(at.x - 8, at.y - 2, 16, 6, Color("8a2a20"))
	px(at.x - 7, at.y - 3, 14, 2, Color("d0503e"))
	px(at.x - 6, at.y - 1, 12, 2, Color("4a1a14"))
	if world.dogs.any(func(d): return d.food_ready):
		for k in [[-5, -2], [-2, -3], [1, -2], [4, -3], [-3, -1], [2, -1]]:
			px(at.x + k[0], at.y + k[1], 2, 2, Color("8a5a2b"))


func draw_actors() -> void:
	var actors := []
	for d in world.dogs:
		if d.pos.y >= 0:
			actors.append([d.pos.y + 24, draw_dog.bind(d)])
	for s in world.critters:
		actors.append([s.pos.y + 8, draw_critter.bind(s)])
	if world.skunk:
		actors.append([world.skunk.pos.y + 8, draw_animal.bind(world.skunk, "skunk", 12, 20)])
	if world.cat:
		actors.append([world.cat.pos.y + 8, draw_animal.bind(world.cat, "cat", 10, 16)])
	var seen := world.people.filter(func(p): return not p.hidden)
	for p in seen:
		actors.append([p.pos.y + 32, draw_friend.bind(p)])
	if world.peek > 0 and not seen.any(func(p): return p.kind == "rachel"):
		actors.append([Config.DOOR_SPOT.y + 32, draw_peek])
	var b := world.burglar
	if b and not b.hidden:
		actors.append([b.pos.y + 32, draw_person.bind(b, "burglar", "!!" if b.frozen > 0 else "")])
	actors.sort_custom(func(a1, a2): return a1[0] < a2[0])
	for a in actors:
		a[1].call()


func draw_dog(d: Dog) -> void:
	var right := d.dir > 0
	var pose := "A"
	match d.mode:
		"nap": pose = "Nap"
		"beg", "poop": pose = "Sit"
		"pee": pose = "Pee"
		"walk", "walkies": pose = "B" if (d.walked >> (2 if d.sprinting else 3)) % 2 else "A"
	var bob := 0
	if d.mode == "dig":
		bob = 2 * ((world.tick >> 2) % 2)
	elif d.mode == "drink" or d.mode == "eat":
		bob = 2
	var at := d.pos.round() + Vector2(0, bob)
	shadow(at.x + 4, d.pos.y + 21, 24)
	if world.is_legend() and d.awake():
		sprite("wingUp" if (world.tick >> 3) % 2 else "wingDown", at + Vector2(4 if right else 12, -4), right)
	sprite(d.info.art + pose, at, right)

	if d.bark_anim > 0:
		for i in 3:
			var length := 4 + i * 4
			px(at.x + (32 if right else -1) + d.dir * (3 + i * 5), at.y + 12 - length / 2.0, 2, length, Color.WHITE)
	if d.awake() and not world.unseen().is_empty():
		text("?", at + Vector2(22 if right else 2, -10))
	if d.mode == "nap" and (world.tick >> 5) % 2:
		text("z", at + Vector2(28 if right else -6, 4 - (world.tick >> 3) % 4))
	if world.has_halo():
		var lift := (8 if d.mode == "nap" else -6) + roundi(sin(world.tick / 15.0))
		sprite("halo", at + Vector2(16 if right else -2, lift))


func draw_critter(s: Dictionary) -> void:
	var hop := 0 if s.life % 16 < 8 else -2
	if s.eating > 0:
		hop = -((s.eating >> 2) % 2)
	shadow(s.pos.x - 6, s.pos.y + 6, 12)
	sprite(s.kind, s.pos + Vector2(-8, -8 + hop), s.dir > 0)


func draw_animal(a: Dictionary, art: String, half: int, shadow_width: int) -> void:
	var step := 0 if a.life % 20 < 10 else -1
	shadow(a.pos.x - shadow_width / 2.0, a.pos.y + 6, shadow_width)
	sprite(art, a.pos + Vector2(-half, -8 + step), a.dir > 0)


func draw_friend(p: Visitor) -> void:
	var art := "deliveryBox" if p.kind == "delivery" and p.has_box else p.kind
	draw_person(p, art, "?!" if p.startled > 0 else "")


func draw_person(p: Visitor, art: String, mark: String) -> void:
	var bob := 2 * ((world.tick >> 3) % 2)
	if p.wait > 0 or p.frozen > 0:
		bob = 3 * ((world.tick >> 4) % 2) if p.kind == "kid" else 0
	shadow(p.pos.x + 4, p.pos.y + 30, 16)
	sprite(art, p.pos - Vector2(0, bob), p.dir > 0)
	if mark:
		text(mark, p.pos + Vector2(6, -12), YELLOW)


func draw_peek() -> void:
	sprite("rachel", Config.DOOR_SPOT, world.dogs[0].center().x > Config.GATE_X)
	text("!!", Config.DOOR_SPOT + Vector2(6, -12), RED)


func draw_cue(v: Visitor) -> void:
	var at := v.cue_spot()
	for i in (world.tick >> 3) % 3 + 1:
		var length := 3 + i * 3
		px(at.x - 8 - i * 4, at.y - length / 2.0, 1, length, Color.WHITE)
		px(at.x + 8 + i * 4, at.y - length / 2.0, 1, length, Color.WHITE)
	centered("*%s*" % v.cue, at + Vector2(0, 8))


func draw_weather() -> void:
	var t := float(world.tick)
	if world.raining:
		for i in 60:
			px(fmod(i * 53 + t * 1.5, Config.W), fmod(i * 97 + t * 6, Config.YARD_H), 1, 4, Color(0.67, 0.78, 1, 0.6))
	elif world.is_winter():
		for i in 40:
			px(fposmod(i * 71 + sin((t + i * 40) / 40) * 6, Config.W), fmod(i * 113 + t * 0.6, Config.YARD_H), 2, 2, Color(1, 1, 1, 0.9))
	elif world.season() == "FALL":
		for i in 10:
			px(fposmod(i * 97 + sin((t + i * 60) / 30) * 10 + t * 0.3, Config.W), fmod(i * 61 + t * 0.5, Config.YARD_H), 2, 2, Color("e0902a") if i % 2 else Color("c0441e"))


func draw_night() -> void:
	var dark := world.darkness()
	if dark <= 0:
		return
	px(0, 0, Config.W, Config.YARD_H, Color(0.04, 0.063, 0.19, dark))
	var glow := minf(1, dark * 2)
	for y in [2 * Config.TILE + 3, 8 * Config.TILE + 3]:
		px(3, y, 10, 9, Color(Color("ffd86b"), glow))
		px(7, y, 2, 9, Color(Color("3a4a5a"), glow))


func draw_lights() -> void:
	if not world.is_winter():
		return
	var cx := YardPainter.EVERGREEN.x * Config.TILE + 8
	for i in LIGHT_SPOTS.size():
		px(cx + LIGHT_SPOTS[i][0], LIGHT_SPOTS[i][1], 1, 1, LIGHT_COLORS[(i + (world.tick >> 5)) % LIGHT_COLORS.size()])


func draw_hud() -> void:
	px(0, 0, Config.W, Config.HUD, Color("0c120a"))
	var score := "SCORE %d" % world.score
	text(score, Vector2(4, 2), RED if world.score < 0 else Color.WHITE)
	if world.has_halo():
		sprite("halo", Vector2(8 + score.length() * 8, 4), true, 1)
	if world.seasons_on:
		centered("RAIN" if world.raining else world.season(), Vector2(Config.W / 2.0, 2), SEASON_COLORS[world.season()])
	right_aligned("DAY %d %s" % [world.day, world.clock_text()], Vector2(Config.W - 2, 2), YELLOW)
	for d in world.dogs:
		draw_dog_meters(d, 4 + d.index * 192, world.dogs.size() > 1)


func draw_dog_meters(d: Dog, x: int, sharing: bool) -> void:
	text(d.info.name, Vector2(x, 13))
	x += 46
	var flash := (world.tick >> 3) % 2 == 1
	var meters := [
		["BARK", d.bark_meter, Config.BARK_METER.warn, Color("8fd14f"), 100],
		["PEE", d.bladder, Config.BLADDER.warn_at, YELLOW if d.bladder >= Config.BLADDER.relief_at else Color("8a7a2a"), 48],
		["POO", d.bowels, Config.POOP.warn_at, Color("c8945a") if d.bowels >= Config.POOP.ready_at else Color("6b4a2b"), 48],
	]
	for m in meters:
		var danger: bool = m[1] >= m[2]
		var label: String = m[0]
		var width: int = m[4]
		if sharing:
			label = "B" if label == "BARK" else label
			width = 22
		text(label, Vector2(x, 13), RED if danger else Color.WHITE)
		x += label.length() * 8 + 2
		px(x, 14, width, 6, Color("2a2a2a"))
		px(x, 14, roundf(width * minf(m[1], 100) / 100), 6, (Color.WHITE if flash else RED) if danger else m[3])
		x += width + (5 if sharing else 8)


func draw_banner(string: String) -> void:
	var w := string.length() * 8 + 16
	var x := (Config.W - w) / 2
	var y := Config.H / 2 - 10
	px(x - 2, y - 2, w + 4, 24, Color.BLACK)
	px(x, y, w, 20, Color("3a1d6e"))
	text(string, Vector2(x + 8, y + 6), YELLOW)
