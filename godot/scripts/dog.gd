class_name Dog
extends RefCounted

const BUSY := ["dig", "beg", "pee", "poop", "drink", "eat", "walkies"]

var world: World
var index := 0
var info: Dictionary

var move := Vector2.ZERO
var run := false

var pos := Vector2.ZERO
var dir := 1
var mode := "idle"
var timer := 0
var walked := 0
var sprinting := false
var heading := Vector2.ZERO
var bark_cooldown := 0
var bark_anim := 0
var barks: Array[int] = []
var bark_meter := 0.0
var last_bark := 0
var quiet_streak := 0
var nap_ticks := 0
var dream_bones: Array[Vector2] = []
var bladder := 30.0
var bowels := 10.0
var accident := false
var stink := 0
var last_drink := 0
var water_refill := 0
var food_ready := true
var muddy := 0
var worn_tile := Vector2i(-1, -1)
var feet_tile := Vector2i(-1, -1)
var lilac_tile := Vector2i(-1, -1)
var last_print := Vector2.INF
var left_foot := false


func _init(in_world: World, dog_index: int) -> void:
	world = in_world
	index = dog_index
	info = Config.DOGS[index]
	pos = info.start
	feet_tile = Config.tile_of(feet())
	last_bark = world.tick
	last_drink = world.tick


func feet() -> Vector2:
	return pos + Vector2(16, 21)


func center() -> Vector2:
	return pos + Vector2(16, 12)


func over_head(lift := 10) -> Vector2:
	return pos + Vector2(16, -lift)


func box() -> Rect2:
	return Rect2(pos + Vector2(4, 6), Vector2(24, 18))


func busy() -> bool:
	return mode in BUSY


func awake() -> bool:
	return mode != "nap"


func pace() -> float:
	return Config.BAD_DOG_PACE if world.score < 0 else world.pace()


func jumped_on(v: Visitor) -> bool:
	if mode != "walk":
		return false
	var head := pos + Vector2(28 if dir > 0 else 4, 8)
	if heading.dot(v.pos + Vector2(12, 18) - center()) <= 0:
		return false
	return Rect2(v.pos + Vector2(5, 8), Vector2(14, 20)).has_point(head)


func press(action: String) -> void:
	match action:
		"bark": bark()
		"sit": start_action("beg", 60)
		"dig": start_action("dig", 40)
		"nap": toggle_nap()
		"pee": start_pee()
		"poop": start_poop()


func start_action(new_mode: String, ticks: int) -> void:
	if busy():
		return
	mode = new_mode
	timer = ticks


func toggle_nap() -> void:
	if busy():
		return
	mode = "nap" if awake() else "idle"
	nap_ticks = 0


func start_pee() -> void:
	if busy():
		return
	if bladder < Config.BLADDER.empty_at:
		world.say("nothing to pee", over_head())
	else:
		start_action("pee", Config.PEE_TICKS)


func start_poop() -> void:
	if busy():
		return
	if bowels < Config.POOP.ready_at:
		world.say("not yet", over_head())
	else:
		start_action("poop", Config.POOP.ticks)


func update() -> void:
	if mode == "walkies":
		follow_leash()
		return
	bark_cooldown = maxi(0, bark_cooldown - 1)
	bark_meter = maxf(0, bark_meter - Config.BARK_METER.drain)
	if water_refill > 0:
		water_refill -= 1
	reward_quiet()
	update_stink()
	update_needs()
	heading = move

	if mode == "nap":
		if move == Vector2.ZERO:
			nap_ticks += 1
			if nap_ticks % 60 == 0:
				world.award(Config.POINTS.nap, "Zzz", pos + Vector2(24, 0))
			return
		mode = "idle"

	if busy():
		timer -= 1
		if mode == "dig" and world.tick % 3 == 0:
			world.dirt(pos + Vector2(16, 22), Color("6b4423"))
		if mode == "pee" and world.tick % 2 == 0:
			world.dirt(pos + Vector2(6 if dir > 0 else 26, 18), Color("ffe14d"))
		if timer <= 0:
			finish_action()
		return

	if water_refill <= 0 and feet().distance_to(Config.BOWL) < 18:
		start_action("drink", Config.DRINK_TICKS)
		return
	if food_ready and feet().distance_to(Config.FOOD_BOWL) < 18:
		start_action("eat", Config.EAT_TICKS)
		return
	if world.burger:
		check_burger()

	sprinting = run and move != Vector2.ZERO
	if move == Vector2.ZERO:
		mode = "idle"
		return
	walk()


func walk() -> void:
	var speed: float = (Config.SPEED.chase if sprinting else Config.SPEED.walk) * pace()
	var to := move.normalized() * speed
	if not blocked(pos + Vector2(to.x, 0)):
		pos.x += to.x
	if not blocked(pos + Vector2(0, to.y)):
		pos.y += to.y
	if absf(move.x) > 0.25:
		dir = int(signf(move.x))
	mode = "walk"
	walked += 1
	if world.is_legend() and world.tick % 2 == 0:
		world.dirt(pos + Vector2(2 if dir > 0 else 30, 10 + randf() * 8), Config.RAINBOW[(world.tick >> 1) % Config.RAINBOW.size()])
	elif sprinting and world.tick % 4 == 0:
		world.dirt(pos + Vector2(4 if dir > 0 else 28, 22), Color("c8d8a0"))
	trample()
	wear_grass()


func blocked(at: Vector2) -> bool:
	for corner in [Vector2(6, 16), Vector2(25, 16), Vector2(6, 23), Vector2(25, 23)]:
		if world.tile_at(at + corner) in Config.SOLID:
			return true
	return false


func follow_leash() -> void:
	if world.walk_away > 0:
		return
	var rachel := world.leash_holder()
	if rachel == null:
		mode = "idle"
		return
	var heel := rachel.pos + Vector2(-4 - (16 + 22 * index) * rachel.dir, 10)
	dir = world.step_toward(self, heel, Config.SPEED.walk)
	walked += 1


func come_home() -> void:
	mode = "idle"
	pos = Vector2(Config.GATE_X - 16 + 30 * index, Config.TILE + 2)
	feet_tile = Config.tile_of(feet())
	dir = 1
	bladder = 0
	bark_meter = 0


func reward_quiet() -> void:
	var quiet_for := world.tick - last_bark
	if quiet_for == 0 or quiet_for % Config.QUIET.ticks != 0:
		return
	quiet_streak = mini(quiet_streak + 1, Config.QUIET.max_streak)
	world.award(Config.POINTS.quiet_dog * quiet_streak, "QUIET DOG", over_head())


func update_dream() -> void:
	if mode != "nap":
		for at in dream_bones:
			world.poof(at)
		dream_bones.clear()
		return
	if dream_bones.size() >= Config.DREAM.bones or nap_ticks % Config.DREAM.every != 1:
		return
	var at: Vector2 = world.mid() + Config.PERSON_FEET
	if dream_bones.any(func(b): return b.distance_to(at) < Config.DREAM.spacing):
		return
	dream_bones.append(at)
	world.poof(at)


func update_stink() -> void:
	if stink <= 0:
		return
	stink -= 1
	if stink % Config.STINK.every == 0:
		world.award(Config.POINTS.stinky, "STINKY", over_head())
	world.stink_puff(pos + Vector2(6, 4))


func update_needs() -> void:
	bladder = minf(100, bladder + Config.BLADDER.fill)
	if bladder >= 100 and not busy():
		mode = "pee"
		timer = Config.PEE_TICKS
		accident = true
		world.say("GOTTA GO", over_head(), Color("ffe14d"))
	bowels = minf(100, bowels + Config.POOP.fill)
	if not busy() and world.tick % Config.HOLDING_EVERY == 0:
		if bladder >= Config.BLADDER.warn_at:
			world.award(Config.POINTS.holding_it, "HOLDING IT", over_head())
		if bowels >= Config.POOP.warn_at:
			world.award(Config.POINTS.holding_it, "HOLDING IT", over_head(18))
		if world.season() == "SUMMER" and world.tick - last_drink > Config.WEATHER.thirst_ticks:
			world.award(Config.POINTS.thirsty, "THIRSTY", over_head(26))
	if bowels >= 100 and not busy():
		mode = "poop"
		timer = Config.POOP.ticks
		world.say("UH OH", over_head(), Color("c8945a"))


func bark() -> void:
	if bark_cooldown > 0 or busy():
		return
	if mode == "nap":
		mode = "idle"
	bark_cooldown = 20
	last_bark = world.tick
	quiet_streak = 0
	bark_anim = 12
	world.sound.emit(info.bark)
	world.rumble.emit(index, 0.2, 0.6, 0.09)

	var mouth := pos + Vector2(16, 10)
	if world.is_night():
		world.award(Config.POINTS.night_bark, "SHH", over_head(12))
	var heard := world.hear_bark(self, mouth)

	barks = barks.filter(func(t): return world.tick - t < 300)
	barks.append(world.tick)
	if not heard.target and barks.size() > 3:
		world.award(Config.POINTS.nuisance_bark, "HUSH", over_head(4))
		world.sound.emit("bad")
		barks.clear()

	var meter := Config.BARK_METER
	bark_meter += meter.per_bark + (0 if heard.target else meter.at_nothing) + (meter.at_friend if heard.rude else 0)
	if bark_meter >= 100:
		world.bad_dog("TOO MUCH BARKING", over_head(16))


func finish_action() -> void:
	match mode:
		"beg":
			world.ask_for_pets(self)
			if mode == "walkies":
				return
		"pee": pee()
		"poop": poop()
		"drink": drink()
		"eat": eat()
		"dig": dig()
	mode = "idle"


func pee() -> void:
	var relief: bool = bladder >= Config.BLADDER.relief_at and not accident
	accident = false
	bladder = 0
	var at := feet()
	var t := world.tile_at(at)
	if t == "f" and not world.is_winter():
		world.plant_seed(Config.tile_of(at))
	elif world.is_sprout(t):
		world.ruin_sprout(at)
	elif not world.is_winter() and (world.is_garden(t) or t == "s"):
		spoil_plants(Config.POINTS.pee_on_plants, "PEED ON PLANTS")
	elif t == "K":
		world.award(Config.POINTS.pee_on_deck, "PEED ON DECK", over_head())
		world.sound.emit("bad")
	else:
		pee_on_grass(at, t, relief)


func pee_on_grass(at: Vector2, t: String, relief: bool) -> void:
	world.puddles.append({ pos = at, t = Config.PUDDLE.lasts })
	var died := t == "w" or t == "z"
	if died:
		world.damage(at, "z")
	else:
		died = world.wear(at, Config.GRASS.per_pee, "pee") == "dead"
	if died:
		world.tidy_today = false
		world.award(Config.POINTS.dead_grass, "DEAD GRASS", over_head())
		world.sound.emit("bad")
	elif relief:
		world.award(Config.POINTS.pee_relief, "RELIEF", over_head())
	else:
		world.say("pee", over_head())


func spoil_plants(points: int, label: String) -> void:
	world.damage(feet(), "x")
	world.tidy_today = false
	world.award(points, label, over_head())
	world.sound.emit("bad")


func poop() -> void:
	bowels = 0
	var at := feet()
	var t := world.tile_at(at)
	if t == "h":
		world.fertilize(at)
	elif world.is_sprout(t):
		world.ruin_sprout(at)
	elif not world.is_winter() and (world.is_garden(t) or t == "s"):
		spoil_plants(Config.POINTS.poop_on_plants, "POOPED ON PLANTS")
	else:
		world.poops.append({ pos = Vector2(pos.x + (4 if dir > 0 else 22), at.y), t = Config.POOP.lasts })
		if t == "K":
			world.award(Config.POINTS.poop_on_deck, "POOPED ON DECK", over_head())
			world.sound.emit("bad")
		else:
			world.say("plop", over_head())


func drink() -> void:
	water_refill = Config.BOWL_REFILL_TICKS * (Config.WEATHER.summer_refill if world.season() == "SUMMER" else 1)
	last_drink = world.tick
	bladder = minf(100, bladder + Config.BLADDER.per_drink)
	world.award(Config.POINTS.drink, "SLURP", Config.BOWL - Vector2(0, 20))
	world.sound.emit("good")


func eat() -> void:
	food_ready = false
	bowels = minf(100, bowels + Config.POOP.per_meal)
	world.award(Config.POINTS.food, "YUM", Config.FOOD_BOWL - Vector2(0, 20))
	world.sound.emit("great")


func dig() -> void:
	var at := feet()
	var t := world.tile_at(at)
	if t in "hf":
		world.fill_hole(at)
		world.say("filled", over_head())
		return
	world.tidy_today = false
	if world.is_sprout(t):
		world.ruin_sprout(at)
	elif t in ".lwyz":
		world.damage(at, "h")
		world.award(Config.POINTS.dig_grass, "HOLE", over_head())
	elif not world.is_winter() and (world.is_garden(t) or t in "sxBb"):
		world.damage(at, "u", false)
		if t in "Bb":
			world.award(Config.POINTS.trample_lilac, "LILACS", over_head())
		else:
			world.award(Config.POINTS.dig_garden, "GARDEN", over_head())
	else:
		world.award(Config.POINTS.dig_again, "SCRATCHED DECK" if t == "K" else "DIRT", over_head())
	world.sound.emit("bad")


func check_burger() -> void:
	var mouth := pos + Vector2(30 if dir > 0 else 2, 10)
	var reach := mouth.distance_to(Config.BURGER)
	var label := Config.BURGER - Vector2(0, 16)
	if reach < 14:
		world.burger = false
		if randf() < Config.WORTH_IT_CHANCE:
			world.award(Config.POINTS.worth_it, "WORTH IT", label)
			world.show_banner("WORTH IT!", 180)
			world.sound.emit("great")
			return
		world.award(Config.POINTS.ate_burger, "ATE THE BURGER", label)
		world.show_banner("BAD DOG! THAT WAS FOR DINNER", 180)
		world.sound.emit("wipeout")
	elif reach < 48 and world.tick % 60 == 0:
		world.say("sniff sniff", over_head())


func trample() -> void:
	var at := feet()
	var tile := Config.tile_of(at)
	var entered := tile != feet_tile
	feet_tile = tile
	var t := world.tile_at(at)
	if t == "B":
		brush_lilac(tile)
		return
	if world.is_sprout(t):
		if entered:
			world.ruin_sprout(at)
		return
	lilac_tile = Vector2i(-1, -1)
	if world.is_winter():
		if entered:
			winter_step(t)
		return
	if not world.is_garden(t) and t != "s":
		return
	world.tidy_today = false
	var planted: String = Config.MAP[tile.y][tile.x]
	world.damage(at, "x")
	match planted:
		"M": world.award(Config.POINTS.trample_tomato, "TOMATOES", over_head())
		"L": world.award(Config.POINTS.trample_garden, "LETTUCE", over_head())
		_: world.award(Config.POINTS.trample_garden, "PLANTS", over_head())
	world.sound.emit("bad")


func brush_lilac(tile: Vector2i) -> void:
	if lilac_tile == tile:
		return
	lilac_tile = tile
	var hits: int = world.lilac_hits.get(tile, 0) + 1
	if hits < Config.LILAC_HITS:
		world.lilac_hits[tile] = hits
		world.say("careful", over_head())
		return
	world.lilac_hits.erase(tile)
	world.tidy_today = false
	world.damage(feet(), "b")
	world.award(Config.POINTS.trample_lilac, "LILACS", over_head())
	world.sound.emit("bad")


func winter_step(t: String) -> void:
	if world.is_garden(t) or t in "sxu":
		if muddy <= 0:
			world.award(Config.POINTS.mud, "MUDDY PAWS", over_head())
		muddy = Config.WEATHER.muddy_prints
	elif t == "K" and muddy > 0:
		world.award(Config.POINTS.muddy_deck, "MUDDY DECK", over_head())
		world.sound.emit("bad")


func wear_grass() -> void:
	var tile := Config.tile_of(feet())
	if tile == worn_tile:
		return
	worn_tile = tile
	if world.wear(feet(), 2 if sprinting else 1, "walk") == "dead":
		world.award(Config.POINTS.mud, "MUD", over_head())
