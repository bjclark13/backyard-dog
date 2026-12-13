class_name World
extends RefCounted

signal sound(sound_name: String)
signal rumble(dog_index: int, weak: float, strong: float, seconds: float)
signal met(who: String, what: String)

const EVERYONE := -1

var seasons_on := true
var second_dog := false

var score := 0
var best := 0
var tick := 0
var day := 1
var minutes := 0.0
var season_index := 0
var raining := false
var tiles: Array = []
var map_version := 0
var tiles_changed := true
var dogs: Array[Dog] = []
var people: Array[Visitor] = []
var burglar: Visitor
var critters: Array = []
var skunk: Dictionary = {}
var cat: Dictionary = {}

var packages: Array = []
var poops: Array = []
var puddles: Array = []
var floats: Array = []
var particles: Array = []
var hearts: Array = []
var tracks: Array = []
var sprouts: Array = []
var regrow: Array = []
var worn := {}
var lilac_hits := {}
var visited := {}
var banner := {}
var burger := false
var peek := 0
var walk_away := 0
var tidy_today := true
var halo_earned := false
var legend_earned := false
var next := {}

var grid := AStarGrid2D.new()


func _init() -> void:
	grid.region = Rect2i(0, 0, Config.COLS, Config.ROWS)
	grid.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_NEVER
	grid.default_compute_heuristic = AStarGrid2D.HEURISTIC_MANHATTAN
	grid.default_estimate_heuristic = AStarGrid2D.HEURISTIC_MANHATTAN
	grid.update()


func reset() -> void:
	var now := Time.get_time_dict_from_system()
	score = 0
	best = 0
	tick = 0
	day = 1
	minutes = now.hour * 60 + now.minute
	season_index = randi() % Config.SEASONS.size()
	raining = false
	burglar = null
	skunk = {}
	cat = {}
	for list in [dogs, people, critters, packages, poops, puddles, floats, particles, hearts, tracks, sprouts, regrow]:
		list.clear()
	for table in [worn, lilac_hits, visited, banner]:
		table.clear()
	burger = false
	peek = 0
	walk_away = 0
	tidy_today = true
	halo_earned = false
	legend_earned = false
	next = { squirrel = 180.0, rabbit = 1800.0, skunk = 600.0, cat = 2400.0, burglar = 1200.0, friend = 480.0 }
	restore_yard()
	dogs.append(Dog.new(self, 0))
	if second_dog:
		dogs.append(Dog.new(self, 1))


func set_second_dog(on: bool) -> void:
	second_dog = on
	if on and dogs.size() < 2:
		dogs.append(Dog.new(self, 1))
		show_banner("LUCY CAME OUT TO PLAY!")
		sound.emit("yap")
	elif not on and dogs.size() > 1:
		dogs.pop_back()
		show_banner("LUCY WENT INSIDE")


func set_seasons(on: bool) -> void:
	seasons_on = on
	raining = false
	tracks.clear()
	tiles_changed = true
	show_banner("SEASONS ON: " + season() if on else "SEASONS OFF")


# --- tiles ---


func tile_at(p: Vector2) -> String:
	var t := Config.tile_of(p)
	if t.x < 0 or t.y < 0 or t.x >= Config.COLS or t.y >= Config.ROWS:
		return "F"
	return tiles[t.y][t.x]


func put_tile(t: Vector2i, ch: String) -> void:
	tiles[t.y][t.x] = ch
	tiles_changed = true
	map_version += 1
	grid.set_point_solid(t, ch not in Config.PEOPLE_WALK_ON)
	grid.set_point_weight_scale(t, 1.0 + (Config.HOLE_DETOUR if ch in "hfeg" else 0.0))


func original(t: Vector2i) -> String:
	return Config.MAP[t.y][t.x]


func restore_yard(keep_sprouts := false) -> void:
	var kept: Array[Vector2i] = []
	if keep_sprouts:
		kept = tiles_matching("eg")
	var old := tiles
	tiles = range(Config.ROWS).map(func(r): return Array(Config.MAP[r].split("")))
	for r in Config.ROWS:
		for c in Config.COLS:
			var t := Vector2i(c, r)
			put_tile(t, old[r][c] if t in kept else original(t))


func forget_regrow(t: Vector2i) -> void:
	regrow = regrow.filter(func(g): return g.tile != t)


func fill_hole(at: Vector2) -> void:
	var t := Config.tile_of(at)
	put_tile(t, original(t))
	forget_regrow(t)


func damage(at: Vector2, ch: String, regrows := true) -> void:
	var t := Config.tile_of(at)
	put_tile(t, ch)
	forget_regrow(t)
	if regrows:
		regrow.append({ tile = t, t = Config.HOLE_TICKS if ch == "h" else Config.REGROW_TICKS })


func update_regrow() -> void:
	for g in regrow:
		g.t -= 1
		var now: String = tiles[g.tile.y][g.tile.x]
		if g.t == Config.REGROW_TICKS / 2 and now in Config.HALFWAY_BACK:
			var halfway: String = Config.HALFWAY_BACK[now]
			put_tile(g.tile, halfway)
			if halfway in "ly":
				worn[g.tile] = Config.GRASS.thin_at
		if g.t <= 0:
			put_tile(g.tile, original(g.tile))
			worn.erase(g.tile)
	regrow = regrow.filter(func(g): return g.t > 0)


func wear(at: Vector2, amount: int, cause: String) -> String:
	var t := Config.tile_of(at)
	var ch: String = tiles[t.y][t.x]
	if ch not in ".ly":
		return ""
	var total: int = worn.get(t, 0) + amount
	worn[t] = total
	var look: Array = Config.WORN_LOOK[cause]
	if total >= Config.GRASS.dead_at:
		damage(at, look[1])
		return "dead"
	if total >= Config.GRASS.thin_at and ch == ".":
		damage(at, look[0])
	return "worn"


func is_garden(t: String) -> bool:
	return t in "PML"


func is_sprout(t: String) -> bool:
	return t in "eg"


func fertilize(at: Vector2) -> void:
	put_tile(Config.tile_of(at), "f")
	say("fertilized", at - Vector2(0, 30), Color("c8945a"))
	sound.emit("good")


func plant_seed(t: Vector2i) -> void:
	put_tile(t, "e")
	forget_regrow(t)
	sprouts.append({ tile = t, t = Config.SPROUT_TICKS })
	say("watered!", Vector2(t) * Config.TILE + Vector2(8, -22), Color("8fd14f"))
	sound.emit("good")


func ruin_sprout(at: Vector2) -> void:
	var t := Config.tile_of(at)
	var grown: bool = tiles[t.y][t.x] == "g"
	put_tile(t, original(t))
	sprouts = sprouts.filter(func(s): return s.tile != t)
	tidy_today = false
	award(Config.POINTS.ruin_plant if grown else Config.POINTS.ruin_seedling, "YOUR PLANT" if grown else "SEEDLING", at - Vector2(0, 30))
	sound.emit("bad")


func update_sprouts() -> void:
	if raining and tick % 60 == 0:
		for t in tiles_matching("f"):
			plant_seed(t)
	if is_winter():
		return
	for s in sprouts:
		s.t -= Config.WEATHER.summer_growth if season() == "SUMMER" else 1
		if s.t > 0:
			continue
		put_tile(s.tile, "g")
		award(Config.POINTS.plant_grew, "IT GREW", Vector2(s.tile) * Config.TILE + Vector2(8, -4))
		sound.emit("great")
	sprouts = sprouts.filter(func(s): return s.t > 0)


func tiles_matching(chars: String) -> Array[Vector2i]:
	var found: Array[Vector2i] = []
	for r in Config.ROWS:
		for c in Config.COLS:
			if tiles[r][c] in chars:
				found.append(Vector2i(c, r))
	return found


# --- score and messages ---


func has_halo() -> bool:
	return score >= Config.HALO_SCORE


func is_legend() -> bool:
	return score >= Config.LEGEND_SCORE


func pace() -> float:
	return 2.0 if has_halo() else 1.0


func say(text: String, at: Vector2, color := Color.WHITE) -> void:
	floats.append({ text = text, pos = at, color = color, t = 70 })


func award(points: int, label: String, at: Vector2) -> void:
	var n := points * 2 if points > 0 and has_halo() else points
	score += n
	best = maxi(best, score)
	say("%s %+d" % [label, n], at, Color("ffe14d") if n > 0 else Color("ff5a5a"))


func show_banner(text: String, ticks := 120) -> void:
	banner = { text = text, t = ticks }


func bad_dog(reason: String, at: Vector2, twice := false) -> void:
	if twice:
		score = -score if score > 0 else score * 2
	else:
		score = mini(score, 0)
	for d in dogs:
		d.bark_meter = 0
	halo_earned = false
	legend_earned = false
	say(reason, at, Color("ff5a5a"))
	show_banner("VERY BAD DOG!" if twice else "BAD DOG!", 180)
	peek = Config.PEEK_TICKS
	sound.emit("wipeout")
	rumble.emit(EVERYONE, 0.6, 1.0, 0.5)


func stinky_bonus(stinky: bool, at: Vector2) -> void:
	if stinky:
		award(Config.POINTS.stinky_burglar, "STINKY DOG", at)


# --- season and time ---


func season() -> String:
	return Config.SEASONS[season_index] if seasons_on else "CLASSIC"


func is_winter() -> bool:
	return season() == "WINTER"


func santa_tonight() -> bool:
	return is_winter() or not seasons_on


func snow_pace() -> float:
	return Config.WEATHER.snow_pace if is_winter() else 1.0


func hour() -> float:
	return minutes / 60.0


func is_night() -> bool:
	if is_winter():
		return hour() < 8 or hour() >= 17
	return hour() < 6 or hour() >= 20


func darkness() -> float:
	var h := hour()
	var t: Array = [6.0, 8.5, 15.5, 18.0] if is_winter() else [5.0, 7.0, 18.0, 21.0]
	if h < t[0] or h >= t[3]:
		return 0.5
	if h < t[1]:
		return 0.5 * (t[1] - h) / (t[1] - t[0])
	if h < t[2]:
		return 0.0
	return 0.5 * (h - t[2]) / (t[3] - t[2])


func clock_text() -> String:
	var m := floori(minutes / 10) * 10
	var h := m / 60
	return "%d:%02d%s" % [h % 12 if h % 12 else 12, m % 60, "AM" if h < 12 else "PM"]


func update_clock() -> void:
	var before := minutes
	minutes += Config.MINUTES_PER_TICK
	update_meals(before)
	if floori(before / 60) != floori(minutes / 60):
		update_rain()
	if before < Config.DAWN * 60 and minutes >= Config.DAWN * 60:
		next_season()
	if minutes < 24 * 60:
		return
	minutes -= 24 * 60
	day += 1
	if tidy_today:
		award(Config.POINTS.tidy_day, "TIDY YARD", dogs[0].over_head())
		show_banner("TIDY YARD ALL DAY!", 180)
		sound.emit("great")
	tidy_today = true


func update_meals(before: float) -> void:
	var passed := func(h: int) -> bool: return before < h * 60 and minutes >= h * 60
	for h in Config.MEALS:
		if passed.call(h):
			for d in dogs:
				d.food_ready = true
			show_banner("BREAKFAST!" if h < 12 else "DINNER TIME!")
			sound.emit("good")
	for cookout in Config.COOKOUTS:
		if passed.call(cookout[0]):
			burger = true
		if passed.call(cookout[1]):
			burger = false


func next_season() -> void:
	if not seasons_on:
		return
	var harvest := harvest_points() if season() == "FALL" else 0
	season_index = (season_index + 1) % Config.SEASONS.size()
	if is_winter():
		for t in tiles_matching("eg"):
			put_tile(t, original(t))
		sprouts.clear()
	raining = false
	tracks.clear()
	for d in dogs:
		d.last_drink = tick
	tiles_changed = true
	var title: String = Config.SEASON_BANNERS[season()]
	show_banner("HARVEST +%d! %s" % [harvest, title] if harvest else title, 180)
	sound.emit("good")


func harvest_points() -> int:
	var total: int = tiles_matching("PMLg").size() * Config.POINTS.harvest
	if total:
		award(total, "HARVEST", dogs[0].over_head(18))
	return total


func update_rain() -> void:
	if season() != "SPRING":
		raining = false
	elif randf() < (Config.WEATHER.rain_stop if raining else Config.WEATHER.rain_start):
		raining = not raining
		if raining:
			show_banner("RAIN!", 90)


# --- getting around ---


func step_toward(e, target: Vector2, base_speed: float) -> int:
	var to: Vector2 = target - e.pos
	e.pos = e.pos.move_toward(target, base_speed * pace())
	return int(signf(to.x)) if absf(to.x) > 0.5 else e.dir


func feet_tile(at: Vector2) -> Vector2i:
	return Config.tile_of(at + Config.PERSON_FEET).clamp(Vector2i.ZERO, Vector2i(Config.COLS - 1, Config.ROWS - 1))


func route_to(v: Visitor, target: Vector2) -> Array[Vector2]:
	var start := feet_tile(v.pos)
	var goal := feet_tile(target)
	var goal_solid := grid.is_point_solid(goal)
	grid.set_point_solid(goal, false)
	var steps := grid.get_id_path(start, goal)
	grid.set_point_solid(goal, goal_solid)
	var route: Array[Vector2] = []
	if steps.is_empty():
		return route
	for t in steps.slice(1, -1):
		route.append(Config.tile_point(t.x, t.y))
	route.append(target)
	return route


func holes_on(route: Array[Vector2]) -> int:
	return route.slice(0, -1).filter(func(p): return tile_at(p + Config.PERSON_FEET) == "h").size()


func can_stand(v: Visitor, at: Vector2) -> bool:
	var there := feet_tile(at)
	return there == feet_tile(v.pos) or tiles[there.y][there.x] in Config.PEOPLE_WALK_ON


func steer_around_dogs(v: Visitor, heading: Vector2) -> Vector2:
	var push := Vector2.ZERO
	for d in dogs:
		var away := v.feet() - (d.pos + Vector2(16, 20))
		var gap := away.length()
		if d.awake() and gap > 0 and gap <= Config.AVOID_RADIUS:
			push += away / gap * (Config.AVOID_RADIUS - gap) / Config.AVOID_RADIUS * 1.5
	return heading if push == Vector2.ZERO else (heading + push).normalized()


func walk(v: Visitor, target: Vector2, base_speed: float) -> void:
	var speed := base_speed * pace()
	var to := target - v.pos
	if to.length() <= speed:
		v.pos = target
		return
	var heading := to.normalized()
	if v.avoid_dogs:
		heading = steer_around_dogs(v, heading)
	var go := heading * speed
	if can_stand(v, v.pos + Vector2(go.x, 0)):
		v.pos.x += go.x
	if can_stand(v, v.pos + Vector2(0, go.y)):
		v.pos.y += go.y
	if absf(heading.x) > 0.1:
		v.dir = int(signf(heading.x))


func follow_path(v: Visitor, speed: float) -> bool:
	if v.wait > 0:
		v.wait -= 1
		return false
	var stop: Dictionary = v.path[v.step]
	if not v.on_last_leg() and not stop.wait and not stop.drop and tile_at(stop.pos + Config.PERSON_FEET) == "h":
		v.skip_leg()
		stop = v.path[v.step]
	if v.route.is_empty() or v.route_version != map_version:
		v.route = route_to(v, stop.pos)
		if v.route.is_empty():
			v.route.append(stop.pos)
		v.route_version = map_version
	var target := v.route[0]
	walk(v, target, speed)
	if v.pos != target:
		return false
	v.route.pop_front()
	if not v.route.is_empty():
		return false
	if stop.wait:
		v.wait = stop.wait
	if stop.drop:
		drop_package(v)
	v.step += 1
	return v.step >= v.path.size()


func update_anchor(v: Visitor, resting: bool) -> bool:
	if not v.anchored or resting or v.pos.distance_to(v.anchor) > 8:
		v.anchored = true
		v.anchor = v.pos
		v.anchor_tick = tick
		return false
	if tick - v.anchor_tick <= Config.GUARD.stuck_ticks:
		return false
	v.slip = Config.GUARD.slip_ticks
	v.anchored = false
	return true


func tripped(v: Visitor) -> bool:
	if v.fleeing:
		return false
	var f := feet_tile(v.pos)
	var here := f.y * Config.COLS + f.x
	if tiles[f.y][f.x] != "h" or v.tripped_at == here:
		return false
	v.tripped_at = here
	v.trips += 1
	say("WHOA", v.over_head(20))
	return true


func in_puddle(v: Visitor) -> bool:
	return puddles.any(func(m): return v.feet().distance_to(m.pos) < Config.PUDDLE.radius)


func stepped_in_poop(v: Visitor) -> bool:
	for i in poops.size():
		if v.feet().distance_to(poops[i].pos) < Config.POOP.step_radius:
			poops.remove_at(i)
			return true
	return false


func scare_off(v: Visitor) -> void:
	if not v.fleeing:
		met.emit(v.kind, "scared")
		if v.kind == "rachel":
			bad_dog("SCARED RACHEL", v.over_head(22), true)
	v.fleeing = true
	v.set_path([Visitor.stop(v.from)])


func random_yard_point() -> Vector2:
	return Vector2(Config.YARD_X + 24 + randf() * (Config.W - Config.YARD_X - 48), 30 + randf() * 130)


func mid() -> Vector2:
	for tries in 30:
		var c := randi_range(6, Config.COLS - 2)
		var r := randi_range(3, 8)
		if Config.MAP[r][c] == ".":
			return Config.tile_point(c, r)
	return Config.tile_point(12, 9)


func nearest_awake_dog(at: Vector2) -> Dog:
	var closest: Dog = null
	for d in dogs:
		if d.awake() and (closest == null or at.distance_to(d.center()) < at.distance_to(closest.center())):
			closest = d
	return closest


# --- barking and pets ---


func unseen() -> Array[Visitor]:
	var found: Array[Visitor] = people.filter(func(p): return p.hidden > 0 and not p.silent)
	if burglar and burglar.hidden > 0 and not burglar.silent:
		found.append(burglar)
	return found


func hear_bark(d: Dog, mouth: Vector2) -> Dictionary:
	var heard := { target = false, rude = false }
	for v in unseen():
		heard.target = true
		var spot := v.cue_spot()
		if mouth.distance_to(spot) > Config.HEARING_RANGE:
			continue
		v.barked += 1
		if v.barked >= Config.NERVE.unseen:
			scare_off_unseen(d, v, spot)
		else:
			say("...", spot + Vector2(0, 18))

	if skunk and not skunk.leaving:
		var away: float = mouth.distance_to(skunk.pos)
		if away < Config.STINK.spook_radius:
			heard.target = true
			spook_skunk(d)
		elif skunk_can_spray_burglar():
			heard.target = true
			skunk_burglar()
		elif away < Config.STINK.shoo_radius:
			heard.target = true
			met.emit("skunk", "scared")
			skunk.leaving = true
			say("shoo", skunk.pos - Vector2(0, 16))

	if burglar and not burglar.hidden and not burglar.fleeing and mouth.distance_to(burglar.center()) < 80:
		heard.target = true
		bark_at_burglar(d)

	for s in critters:
		if mouth.distance_to(s.pos) < 72:
			heard.target = true
			if not s.tallied:
				met.emit(s.kind, "scared")
			s.tallied = true
			s.scared = 60

	if cat and mouth.distance_to(cat.pos) < Config.CAT.spook_radius:
		heard.target = true
		spook_cat()

	for p in people:
		if p.hidden or mouth.distance_to(p.center()) >= 80:
			continue
		heard.target = true
		heard.rude = true
		p.startled = 45
		award(Config.POINTS.bark_at_friend, Config.FRIENDS[p.kind].label, p.over_head())
		p.barked += 1
		if p.barked >= Config.NERVE.friend and not p.fleeing:
			scare_off(p)
			say("SCARED OFF", p.over_head(22), Color("ff5a5a"))
	if heard.rude:
		sound.emit("bad")
	return heard


func bark_at_burglar(d: Dog) -> void:
	var b := burglar
	b.barked += 1
	if b.barked >= Config.NERVE.burglar:
		b.frozen = 0
		scare_off(b)
		var elapsed := tick - b.shown_at
		var bonus := roundi(Config.POINTS.fast_scare_bonus * maxf(0, 1.0 - float(elapsed) / Config.FAST_SCARE_TICKS))
		award(Config.POINTS.scare_off_burglar + bonus, "FAST SCARE" if bonus > 150 else "RAN OFF", b.over_head())
		stinky_bonus(d.stink > 0, b.over_head(18))
		show_banner("BURGLAR RAN OFF IN %.1f SECONDS!" % (elapsed / 60.0))
	elif b.frozen <= 0:
		b.frozen = 90
		award(Config.POINTS.scare_burglar, "SCARED", b.over_head())


func scare_off_unseen(d: Dog, v: Visitor, spot: Vector2) -> void:
	var at := spot + Vector2(0, 18)
	met.emit(v.kind, "scared")
	if v == burglar:
		award(Config.POINTS.scare_off_burglar + Config.POINTS.fast_scare_bonus, "BURGLAR", at)
		stinky_bonus(d.stink > 0, at - Vector2(0, 8))
		show_banner("IT WAS A BURGLAR!")
		sound.emit("great")
		burglar = null
		return
	var label: String = Config.FRIENDS[v.kind].label
	award(Config.POINTS.scared_off_unseen_friend, label, at)
	show_banner("OOPS, IT WAS " + (label if label.begins_with("THE ") or v.is_family() or v.kind == "santa" else "THE " + label))
	sound.emit("bad")
	if v.kind == "rachel":
		bad_dog("SCARED RACHEL", at - Vector2(0, 8), true)
	people.erase(v)


func ask_for_pets(d: Dog) -> void:
	var in_reach := func(v: Visitor) -> bool: return not v.hidden and d.center().distance_to(v.center()) < 52
	var nearby := people.filter(in_reach)
	if not nearby.is_empty():
		pets_from_friend(d, nearby[0])
	elif burglar and in_reach.call(burglar) and not burglar.petted:
		burglar.petted[d.index] = tick
		award(Config.POINTS.pets_from_burglar, "TRAITOR", burglar.over_head())
		met.emit("burglar", "pets")
		sound.emit("bad")
	else:
		say("no one to pet me", d.over_head())


func pets_from_friend(d: Dog, friend: Visitor) -> void:
	var again: int = Config.PET_AGAIN_TICKS.get(friend.kind, 0)
	var since: int = tick - friend.petted[d.index] if d.index in friend.petted else -1
	var ready := since < 0 or (again > 0 and since >= again)
	if friend.kind == "rachel" and not friend.fleeing and d.stink <= 0:
		start_walk(friend)
		return
	if not ready:
		say("again in a bit" if again else "already petted", d.over_head())
		return
	friend.petted[d.index] = tick
	if d.stink > 0:
		award(Config.POINTS.stinky_pets, "PEW", friend.over_head())
		say("NOT NOW", friend.over_head(20))
		sound.emit("bad")
		return
	if friend.kind == "santa":
		award(1000, "HO HO HO", friend.over_head())
	else:
		award(Config.POINTS.pets, "PETS", friend.over_head())
	met.emit(friend.kind, "pets")
	for i in 3:
		hearts.append({ pos = d.over_head(4 + i * 4) + Vector2(-10 + i * 8, 0), t = 60 })
	sound.emit("good")
	rumble.emit(d.index, 0.25, 0.0, 0.8)


# --- the walk ---


func leash_holder() -> Visitor:
	for p in people:
		if p.leash:
			return p
	return null


func start_walk(rachel: Visitor) -> void:
	rachel.leash = true
	rachel.set_path([Visitor.stop(Config.GATE_SPOT)])
	for d in dogs:
		d.mode = "walkies"
	met.emit("rachel", "pets")
	show_banner("WALKIES!")
	sound.emit("great")


func on_walk() -> bool:
	return dogs.any(func(d): return d.mode == "walkies")


func update_walk() -> void:
	if walk_away <= 0:
		return
	walk_away -= 1
	if walk_away > 0:
		return
	restore_yard(true)
	regrow.clear()
	worn.clear()
	lilac_hits.clear()
	for d in dogs:
		if d.mode == "walkies":
			d.come_home()
	show_banner("BACK FROM A WALK! " + ("FRESH START" if score < 0 else "YARD GOOD AS NEW"), 180)
	score = maxi(score, 0)
	sound.emit("great")


# --- critters, skunk and cat ---


func critter_out(kind: String) -> bool:
	return Config.in_hours(hour(), Config.CRITTERS[kind].hours)


func spawn_critter(kind: String) -> void:
	var home: Vector2 = Config.TREES.pick_random() if kind == "squirrel" else Vector2(Config.YARD_X + 4, randi_range(1, 5) * 2 * Config.TILE + 8)
	var s := { kind = kind, pos = home, home = home, target = home, dir = 1, life = 0, scared = 0, eating = 0, gone = false, tallied = false, last_print = Vector2.INF, left_foot = false }
	pick_critter_target(s)
	critters.append(s)


func pick_critter_target(s: Dictionary) -> void:
	var food := tiles_matching(Config.CRITTERS[s.kind].eats)
	if not food.is_empty() and randf() < 0.5:
		s.target = Vector2(food.pick_random()) * Config.TILE + Vector2(8, 8)
	else:
		s.target = random_yard_point()


func update_critters() -> void:
	for s in critters:
		update_critter(s)
	critters = critters.filter(func(s): return not s.gone)


func update_critter(s: Dictionary) -> void:
	var kind: Dictionary = Config.CRITTERS[s.kind]
	s.life += 1
	s.scared = maxi(0, s.scared - 1)
	var threat := nearest_awake_dog(s.pos)
	var away: Vector2 = s.pos - (threat.pos + Vector2(16, 14)) if threat else Vector2.ZERO

	if (threat and away.length() < 56) or s.scared:
		if s.eating > 0:
			s.eating = 0
			award(Config.POINTS.saved_plant, "SAVED PLANT", s.pos - Vector2(0, 18))
		var jitter := sin(s.life / 9.0) * 20
		var flee_to: Vector2 = s.pos + away.normalized() * 30 + Vector2(jitter, -jitter)
		s.dir = step_toward(s, flee_to, kind.scared if s.scared else kind.flee)
	elif s.eating > 0:
		s.eating -= 1
		if s.eating == 0:
			finish_munching(s)
	elif s.life > 600 or not critter_out(s.kind):
		s.dir = step_toward(s, s.home, kind.home)
		if s.pos.distance_to(s.home) < 2:
			s.gone = true
			say("got away", s.pos + Vector2(30 if s.home.x < Config.W / 2.0 else -30, 6))
	elif s.pos.distance_to(s.target) < 3:
		if not is_winter() and tile_at(s.pos) in kind.eats:
			s.eating = kind.munch
			say("munch", s.pos - Vector2(0, 18))
		pick_critter_target(s)
	else:
		s.dir = step_toward(s, s.target, kind.roam)

	s.pos = s.pos.clamp(Vector2(Config.YARD_X + 4, 20), Vector2(Config.W - 8, Config.YARD_H - 24))

	if s.gone:
		return
	for d in dogs:
		if d.awake() and d.box().intersects(Rect2(s.pos - Vector2(7, 5), Vector2(14, 11))):
			s.gone = true
			award(kind.caught, kind.label, s.pos - Vector2(0, 18))
			show_banner("GOT THE %s!" % kind.label, 90)
			confetti(s.pos)
			sound.emit("great")
			rumble.emit(d.index, 0.4, 0.4, 0.15)
			return


func finish_munching(s: Dictionary) -> void:
	if is_winter() or tile_at(s.pos) not in Config.CRITTERS[s.kind].eats:
		return
	damage(s.pos, "x")
	award(Config.CRITTERS[s.kind].ate, "MUNCHED", s.pos - Vector2(0, 18))


func spawn_skunk() -> void:
	var home := Vector2([Config.YARD_X + 4, Config.W - 8].pick_random(), randi_range(3, 8) * Config.TILE + 8)
	skunk = { pos = home, home = home, dir = 1, life = 0, target = random_yard_point(), leaving = false }


func spook_skunk(d: Dog) -> void:
	if skunk.leaving:
		return
	met.emit("skunk", "scared")
	skunk.leaving = true
	d.stink = Config.STINK.ticks
	say("PEE-YEW!", d.over_head(14), Color("9be37a"))
	show_banner("SKUNKED!")
	sound.emit("bad")
	rumble.emit(d.index, 0.5, 0.5, 0.4)
	spray_cloud(skunk.pos)


func spray_cloud(at: Vector2) -> void:
	for i in 24:
		drift(at - Vector2(0, 4), Vector2((randf() - 0.5) * 3, -randf() * 2), 40, Color("9be37a"))


func stink_puff(at: Vector2) -> void:
	if tick % 6 == 0:
		drift(at + Vector2(randf() * 20, 0), Vector2((randf() - 0.5) * 0.4, -0.4), 30, Color("9be37a"))


func skunk_can_spray_burglar() -> bool:
	return burglar and not burglar.hidden and not burglar.fleeing and burglar.center().distance_to(skunk.pos) < Config.STINK.spray_radius


func skunk_burglar() -> void:
	var b := burglar
	met.emit("skunk", "scared")
	skunk.leaving = true
	skunk.dir = 1 if b.center().x > skunk.pos.x else -1
	b.frozen = 0
	b.stinky = true
	scare_off(b)
	award(Config.POINTS.skunked_burglar, "SKUNKED", b.over_head())
	var redeemed := score < 0
	if redeemed:
		score = 0
	show_banner("REDEEMED! SCORE BACK TO 0" if redeemed else "THE SKUNK GOT THE BURGLAR!", 180)
	sound.emit("great")
	rumble.emit(EVERYONE, 0.4, 0.4, 0.3)
	spray_cloud(skunk.pos)
	spray_cloud(b.center())


func update_skunk() -> void:
	if not skunk:
		return
	skunk.life += 1
	if skunk.life > Config.STINK.stays or not is_night():
		skunk.leaving = true
	if skunk.leaving:
		skunk.dir = step_toward(skunk, skunk.home, Config.SPEED.skunk_leaving)
		if skunk.pos.distance_to(skunk.home) < 2:
			skunk = {}
		return
	if skunk.pos.distance_to(skunk.target) < 3:
		skunk.target = random_yard_point()
	skunk.dir = step_toward(skunk, skunk.target, Config.SPEED.skunk)
	for d in dogs:
		if d.mode == "walk" and (d.pos + Vector2(16, 16)).distance_to(skunk.pos) < Config.STINK.touch_radius:
			spook_skunk(d)


func spawn_cat() -> void:
	cat = { pos = Config.CAT_DOOR, dir = 1, life = 0, scared = 0, escape = Config.CAT_ESCAPES.pick_random(), tallied = false }
	say("meow", Config.CAT_DOOR - Vector2(0, 20), Color("d0d0d8"))


func spook_cat() -> void:
	if not cat.tallied:
		met.emit("cat", "scared")
	cat.tallied = true
	if cat.scared == 0:
		say("HISS", cat.pos - Vector2(0, 16), Color("d0d0d8"))
	cat.scared = Config.CAT.scared_ticks


func update_cat() -> void:
	if not cat:
		return
	cat.life += 1
	for d in dogs:
		if d.mode == "walk" and (d.pos + Vector2(16, 16)).distance_to(cat.pos) < Config.CAT.touch_radius:
			spook_cat()
	if cat.scared > 0:
		cat.scared -= 1
		cat.dir = step_toward(cat, Config.CAT_DOOR, Config.SPEED.cat_flee)
		if cat.pos.distance_to(Config.CAT_DOOR) < 3:
			award(Config.POINTS.cat_home, "BACK INSIDE", cat.pos - Vector2(0, 16))
			sound.emit("good")
			cat = {}
		return
	cat.dir = step_toward(cat, cat.escape, Config.SPEED.cat_sneak)
	if cat.pos.distance_to(cat.escape) < 3:
		award(Config.POINTS.cat_got_away, "CAT GOT AWAY", cat.pos + Vector2(0, 10))
		show_banner("THE CAT GOT AWAY!")
		sound.emit("bad")
		cat = {}


# --- the burglar ---


func random_gate_cue() -> String:
	return ["crunch", "thud", "rustle"].pick_random()


func recently_at(spot: Vector2) -> bool:
	var visitors: Array[Visitor] = people.duplicate()
	if burglar:
		visitors.append(burglar)
	return visitors.any(func(v): return v.from == spot and (v.hidden > 0 or tick - v.shown_at < Config.GATE_GAP_TICKS))


func spawn_burglar(sneaky := false) -> void:
	var from_side := not sneaky and not recently_at(Config.SIDE_SPOT) and randf() < 0.5
	var b := Visitor.new()
	b.kind = "burglar"
	var start: Vector2 = Config.SIDE_SPOT if from_side else Config.GATE_SPOT
	var stops := [Visitor.stop(start), Visitor.stop(Config.DOOR_SPOT)]
	if not from_side:
		stops.insert(1, Visitor.stop(mid()))
	b.set_path(stops, 1)
	b.pos = start
	b.from = start
	b.dir = -1 if from_side else 1
	b.silent = sneaky
	b.hidden = Config.SNEAK_TICKS if sneaky else Config.HEARING_TICKS
	b.cue = random_gate_cue()
	burglar = b
	if not sneaky:
		sound.emit(b.cue)
	next.burglar = Config.between(Config.SPAWN.burglar)


func is_guarded(entry: Vector2) -> bool:
	return dogs.any(func(d): return d.awake() and (d.pos + Vector2(16, 20)).distance_to(entry + Config.PERSON_FEET) < Config.GUARD.radius)


func choose_entry(b: Visitor) -> void:
	var pick := Vector2.INF
	var lowest := INF
	for entry: Vector2 in [Config.DOOR_SPOT, Config.WINDOW_SPOT]:
		var route := route_to(b, entry)
		if route.is_empty():
			continue
		var cost := (2000 if is_guarded(entry) else 0) + holes_on(route) * 1000 + route.size()
		if cost < lowest:
			lowest = cost
			pick = entry
	if pick == Vector2.INF or pick == b.path[-1].pos:
		return
	b.path[-1] = Visitor.stop(pick)
	b.route.clear()


func guard_check(b: Visitor) -> void:
	var near := false
	for d in dogs:
		if not d.awake():
			continue
		var paws := d.pos + Vector2(16, 20)
		if not b.on_last_leg() and paws.distance_to(b.path[b.step].pos + Config.PERSON_FEET) < Config.AVOID_RADIUS:
			b.skip_leg()
		near = near or paws.distance_to(b.feet()) < Config.AVOID_RADIUS + 8
	b.stalled = b.stalled + 1 if near and is_guarded(b.path[-1].pos) else 0
	if b.stalled < Config.GUARD.patience:
		return
	award(Config.POINTS.guarded, "GUARDED", b.over_head())
	show_banner("THE BURGLAR GAVE UP!")
	sound.emit("good")
	scare_off(b)


func update_burglar() -> void:
	var b := burglar
	if b == null:
		return
	if b.hidden > 0:
		update_hidden_burglar(b)
		return

	if not b.fleeing and b.on_last_leg() and (tick % Config.GUARD.rethink_ticks == 0 or not b.chose_entry):
		b.chose_entry = true
		choose_entry(b)
	if b.stinky:
		stink_puff(b.pos + Vector2(2, 4))
	b.slip = maxi(0, b.slip - 1)
	b.avoid_dogs = b.slip == 0
	if not b.fleeing and b.avoid_dogs:
		guard_check(b)

	if in_puddle(b):
		if b.slowed <= 0:
			say("ew", b.over_head(6))
		b.slowed = Config.PUDDLE.slow_ticks
	elif b.slowed > 0:
		b.slowed -= 1
	var rate: float = (Config.FLEE_SPEEDUP if b.fleeing else 1.0) * (Config.PUDDLE.slow_by if b.slowed > 0 else 1.0) * snow_pace()

	if b.frozen > 0:
		b.frozen -= 1
	elif follow_path(b, Config.SPEED.burglar * rate):
		if not b.fleeing:
			rob(b)
		burglar = null
		return

	if update_anchor(b, b.frozen > 0 or b.wait > 0 or b.stalled > 0) and not b.on_last_leg():
		b.skip_leg()

	if tripped(b):
		b.frozen = 45
		if b.trips >= Config.TRIPS_TO_GIVE_UP:
			award(Config.POINTS.burglar_blocked, "TRIPPED TWICE", b.over_head())
			show_banner("THE BURGLAR GAVE UP!")
			sound.emit("great")
			scare_off(b)

	if stepped_in_poop(b):
		award(Config.POINTS.poop_mine, "STEPPED IN IT", b.over_head())
		stinky_bonus(dogs.any(func(d): return d.stink > 0), b.over_head(18))
		show_banner("THE BURGLAR STEPPED IN POOP!")
		sound.emit("great")
		b.frozen = 0
		scare_off(b)

	for d in dogs:
		if d.mode == "walk" and d.box().intersects(b.box()):
			award(Config.POINTS.burglar, "GOTCHA", b.over_head())
			show_banner("BURGLAR CAUGHT!")
			sound.emit("great")
			rumble.emit(d.index, 0.8, 0.8, 0.3)
			burglar = null
			return


func update_hidden_burglar(b: Visitor) -> void:
	b.hidden -= 1
	if b.hidden == 0:
		b.shown_at = tick
		if not b.silent:
			show_banner("INTRUDER!")
			sound.emit("alarm")
			rumble.emit(EVERYONE, 0.5, 0.2, 0.4)
	elif not b.silent and b.hidden % 40 == 0:
		sound.emit(b.cue)


func rob(b: Visitor) -> void:
	if packages.any(func(p): return p.gift):
		award(Config.POINTS.robbed_gifts, "STOLE THE GIFTS", b.over_head())
		show_banner("THE BURGLAR STOLE THE GIFTS!")
	elif not packages.is_empty():
		award(Config.POINTS.robbed_package, "STOLE THE PACKAGE", b.over_head())
		show_banner("THE BURGLAR STOLE THE PACKAGE!")
	else:
		award(Config.POINTS.robbed, "ROBBED", b.over_head())
		show_banner("THE BURGLAR GOT IN!")
	packages.clear()
	sound.emit("bad")
	rumble.emit(EVERYONE, 1.0, 0.3, 1.0)


# --- friends ---


func night_of() -> int:
	return day - (1 if hour() < 12 else 0)


func visits_tonight(kind: String) -> int:
	var seen: Dictionary = visited.get(kind, {})
	return seen.count if seen and seen.night == night_of() else 0


func owes_visit(kind: String) -> bool:
	return visits_tonight(kind) < Config.NIGHTLY[kind]


func is_here(kind: String) -> bool:
	return people.any(func(p): return p.kind == kind)


func nightly_due() -> bool:
	return Config.in_hours(hour(), Config.NIGHTLY_HURRY) and Config.NIGHTLY.keys().any(
		func(k): return owes_visit(k) and (k != "santa" or santa_tonight()) and not is_here(k))


func can_visit(kind: String) -> bool:
	var friend: Dictionary = Config.FRIENDS[kind]
	if not Config.in_hours(hour(), friend.hours) or is_here(kind):
		return false
	if friend.exit == Config.GATE_SPOT and (burglar or recently_at(Config.GATE_SPOT)):
		return false
	if friend.exit == Config.SIDE_SPOT and (recently_at(Config.SIDE_SPOT) or (burglar and kind != "hero")):
		return false
	if kind == "santa" and not santa_tonight():
		return false
	if kind == "rachel" and randf() > Config.RACHEL.chance:
		return false
	return kind not in Config.NIGHTLY or owes_visit(kind)


func friend_path(kind: String) -> Array:
	var gate := Visitor.stop(Config.GATE_SPOT)
	var door := Visitor.stop(Config.DOOR_SPOT)
	var side := Visitor.stop(Config.SIDE_SPOT)
	match kind:
		"delivery": return [gate, Visitor.stop(mid()), Visitor.stop(Config.DOOR_SPOT, 60, true), Visitor.stop(mid()), gate]
		"santa": return [gate, Visitor.stop(mid()), Visitor.stop(Config.DOOR_SPOT, 90, true), Visitor.stop(mid()), gate]
		"visitor": return [gate, Visitor.stop(mid()), door]
		"kid":
			var games := range(5).map(func(_i): return Visitor.stop(mid(), 240))
			return [door] + games + [door]
		"rachel": return [door, Visitor.stop(mid(), 300), Visitor.stop(mid(), 300), door]
		"hero": return [side, Visitor.stop(mid(), 150), Visitor.stop(mid(), 150), side]
	if burglar or recently_at(Config.SIDE_SPOT) or randf() < 0.5:
		var porch := Visitor.stop(Config.NEIGHBOR_DOOR)
		return [porch, Visitor.stop(Vector2(22, 70)), Visitor.stop(Vector2(36, 24), 150), Visitor.stop(Vector2(30, 76), 120), porch]
	return [side, Visitor.stop(Config.tile_point(14, 10), 180), side]


func spawn_friend() -> void:
	var open: Array = Config.FRIENDS.keys().filter(can_visit)
	if Config.in_hours(hour(), Config.NIGHTLY_HURRY):
		var due := open.filter(func(k): return k in Config.NIGHTLY)
		if not due.is_empty():
			open = due
	if is_winter() and "delivery" in open:
		for i in Config.WEATHER.winter_deliveries - 1:
			open.append("delivery")
	if not open.is_empty():
		add_friend(open.pick_random())


func add_friend(kind: String) -> Visitor:
	if kind in Config.NIGHTLY:
		visited[kind] = { night = night_of(), count = visits_tonight(kind) + 1 }
	var p := Visitor.new()
	p.kind = kind
	p.set_path(friend_path(kind), 1)
	p.pos = p.path[0].pos
	p.from = p.pos
	p.dir = -1 if p.from == Config.SIDE_SPOT else 1
	p.hidden = Config.HEARING_TICKS
	p.cue = "creak" if p.from in [Config.NEIGHBOR_DOOR, Config.DOOR_SPOT] else random_gate_cue()
	p.has_box = kind == "delivery" or kind == "santa"
	people.append(p)
	sound.emit(p.cue)
	return p


func drop_package(v: Visitor) -> void:
	if not v.has_box:
		return
	v.has_box = false
	var gift := v.kind == "santa"
	packages.append({ pos = v.pos + Vector2(6, 26), gift = gift, t = Config.GIFT_TICKS if gift else Config.PACKAGE_TICKS })


func hunt(p: Visitor) -> void:
	var b := burglar
	if not p.hunting or p.route.is_empty() or tick % 30 == 0:
		p.route = route_to(p, b.pos)
		if p.route.is_empty():
			p.route.append(b.pos)
	p.hunting = true
	var target := p.route[0]
	walk(p, target, Config.SPEED.hero_hunting)
	if p.pos == target:
		p.route.pop_front()
	if not p.box().intersects(b.box()):
		return
	award(Config.POINTS.hero_catch, "SUPERHERO!", b.over_head())
	show_banner("THE SUPERHERO GOT THE BURGLAR!")
	sound.emit("great")
	burglar = null
	p.route.clear()
	p.hunting = false


func update_people() -> void:
	for p in people.duplicate():
		update_friend(p)
	people = people.filter(func(p): return not p.gone)


func update_friend(p: Visitor) -> void:
	if p.hidden > 0:
		p.hidden -= 1
		if p.hidden == 0:
			p.shown_at = tick
			if p.kind == "delivery" and burglar == null and randf() < Config.SNEAK_CHANCE:
				spawn_burglar(true)
		elif p.hidden % 45 == 0:
			sound.emit(p.cue)
		return
	p.startled = maxi(0, p.startled - 1)
	p.slip = maxi(0, p.slip - 1)
	p.avoid_dogs = p.slip == 0 and not p.leash
	update_anchor(p, p.wait > 0)

	if p.kind == "hero" and not p.fleeing and burglar and not burglar.hidden:
		hunt(p)
	else:
		if p.hunting:
			p.route.clear()
			p.hunting = false
		var boost := Config.FLEE_SPEEDUP if p.fleeing else 2.0 if p.startled > 0 else 1.0
		p.gone = follow_path(p, Config.FRIENDS[p.kind].speed * boost * snow_pace())

	if p.leash:
		if p.gone:
			walk_away = Config.RACHEL.walk_ticks
			for d in dogs:
				if d.mode == "walkies":
					d.pos.y = -100
		return

	if tripped(p):
		award(Config.POINTS.friend_tripped, "TRIPPED", p.over_head())
		sound.emit("bad")
		if p.trips >= Config.TRIPS_TO_GIVE_UP:
			scare_off(p)

	if stepped_in_poop(p):
		award(Config.POINTS.poop_on_family if p.is_family() else Config.POINTS.poop_on_friend, "STEPPED IN IT", p.over_head())
		say("EWW", p.over_head(20))
		sound.emit("bad")
		scare_off(p)

	if not p.touched and dogs.any(func(d): return d.jumped_on(p)):
		p.touched = true
		scare_off(p)
		award(Config.POINTS.jump_on_friend, "JUMPED UP", p.over_head())
		sound.emit("bad")


# --- every tick ---


func stamp(e, at: Vector2, kind: String) -> void:
	if at.distance_to(e.last_print) < Config.WEATHER.track_step:
		return
	e.last_print = at
	e.left_foot = not e.left_foot
	tracks.append({ pos = at + Vector2(-2 if e.left_foot else 2, 0), t = Config.WEATHER.track_ticks, kind = kind })


func update_tracks() -> void:
	if not is_winter():
		return
	for d in dogs:
		if d.pos.y < 0:
			continue
		var before := tracks.size()
		stamp(d, d.feet(), "mud" if d.muddy > 0 else "dog")
		if tracks.size() > before and d.muddy > 0:
			d.muddy -= 1
	for p in people:
		if not p.hidden:
			stamp(p, p.feet(), "person")
	if burglar and not burglar.hidden:
		stamp(burglar, burglar.feet(), "burglar")
	for s in critters:
		stamp(s, s.pos + Vector2(0, 4), "critter")
	age(tracks)
	while tracks.size() > Config.WEATHER.max_tracks:
		tracks.pop_front()


func due(what: String, speed := 1.0) -> bool:
	next[what] -= speed
	return next[what] <= 0


func critter_count(kind: String) -> int:
	return critters.filter(func(s): return s.kind == kind).size()


func update_spawns() -> void:
	if on_walk():
		return
	var night := is_night()
	for kind in Config.CRITTERS:
		if due(kind):
			if critter_out(kind) and critter_count(kind) < Config.CRITTERS[kind].max:
				spawn_critter(kind)
			next[kind] = Config.between(Config.SPAWN[kind])
			if kind == "squirrel" and season() == "FALL":
				next[kind] /= Config.WEATHER.fall_squirrels
	if not cat and due("cat"):
		spawn_cat()
		next.cat = Config.between(Config.SPAWN.cat)
	if not skunk and due("skunk"):
		if night and (not is_winter() or randf() < Config.WEATHER.winter_skunks):
			spawn_skunk()
		next.skunk = Config.between(Config.SPAWN.skunk)
	if burglar:
		next.burglar -= 1 if night else 0
	elif due("burglar", 2 if night else 1):
		if recently_at(Config.GATE_SPOT):
			next.burglar = 60
		else:
			spawn_burglar()
	if due("friend"):
		if people.size() < 2 or nightly_due():
			spawn_friend()
		next.friend = Config.between(Config.SPAWN.friend) / (Config.LATE_NIGHT_VISITS_FASTER if hour() < 6 else 1.0)
		if nightly_due():
			next.friend = minf(next.friend, Config.NIGHTLY_RETRY_TICKS)


func dirt(at: Vector2, color: Color) -> void:
	particles.append({ pos = at, v = Vector2((randf() - 0.5) * 2, -1 - randf()), t = 20, color = color, fall = 0.15 })


func drift(at: Vector2, v: Vector2, ticks: int, color: Color) -> void:
	particles.append({ pos = at, v = v, t = ticks, color = color, fall = 0.0 })


func poof(at: Vector2) -> void:
	for i in 8:
		drift(at, Vector2.from_angle(i / 8.0 * TAU) * 0.6, 18, Color.WHITE)


func age(things: Array) -> void:
	for i in range(things.size() - 1, -1, -1):
		things[i].t -= 1
		if things[i].t <= 0:
			things.remove_at(i)


func update_effects() -> void:
	if burger and tick % 10 == 0:
		drift(Config.BURGER + Vector2(-4 + randf() * 8, -10), Vector2(0, -0.6), 30, Color("d8d8d8"))
	for f in floats:
		f.pos.y -= 0.35
	for h in hearts:
		h.pos.y -= 0.5
	for p in particles:
		p.pos += p.v
		p.v.y += p.fall
	for list in [floats, hearts, particles, packages, poops, puddles]:
		age(list)
	if banner:
		banner.t -= 1
		if banner.t <= 0:
			banner = {}
	for d in dogs:
		d.bark_anim = maxi(0, d.bark_anim - 1)
		d.update_dream()
	peek = maxi(0, peek - 1)


func update() -> void:
	tick += 1
	update_clock()
	update_walk()
	for d in dogs:
		d.update()
	update_critters()
	update_skunk()
	update_cat()
	update_burglar()
	update_people()
	update_regrow()
	update_sprouts()
	update_tracks()
	update_spawns()
	update_effects()
	if has_halo() and not halo_earned:
		halo_earned = true
		show_banner("ANGEL DOGGIE! 2X SPEED, 2X POINTS", 240)
		sound.emit("angel")
	if is_legend() and not legend_earned:
		legend_earned = true
		show_banner("YOU WIN! LEGENDARY GOOD DOG!", 300)
		fireworks()
		sound.emit("win")


func confetti(at: Vector2) -> void:
	for i in 28:
		var v := Vector2.from_angle(i / 28.0 * TAU) * randf_range(1.0, 2.5) - Vector2(0, 1.5)
		particles.append({ pos = at, v = v, t = 45, color = Config.RAINBOW[i % Config.RAINBOW.size()], fall = 0.15 })


func fireworks() -> void:
	for burst in 6:
		var at := Vector2(randf_range(Config.YARD_X + 20, Config.W - 20), randf_range(20, 80))
		for i in 24:
			var v := Vector2.from_angle(i / 24.0 * TAU) * randf_range(1.5, 2.5) - Vector2(0, 1)
			particles.append({ pos = at, v = v, t = 50 + burst * 8, color = Config.RAINBOW[burst], fall = 0.15 })
