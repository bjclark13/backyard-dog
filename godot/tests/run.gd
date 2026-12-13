extends SceneTree

# godot --headless --path godot -s tests/run.gd

var failed := 0


func _init() -> void:
	seed(7)
	check_walk()
	check_planting()
	check_burglar()
	check_skunk()
	check_redemption()
	check_deck()
	check_catches()
	check_dream()
	check_night_visitors()
	check_two_dogs()
	check_winter()
	soak()
	print("FAILED: %d" % failed if failed else "ALL PASSED")
	quit(1 if failed else 0)


func expect(ok: bool, what: String) -> void:
	print(("ok    " if ok else "FAIL  ") + what)
	failed += 0 if ok else 1


func new_world(two_dogs := false, seasons := false) -> World:
	var w := World.new()
	w.second_dog = two_dogs
	w.seasons_on = seasons
	w.reset()
	w.minutes = 12 * 60
	return w


func run(w: World, ticks: int) -> void:
	for i in ticks:
		w.update()


func quiet(w: World) -> void:
	for what in w.next:
		w.next[what] = 1e9


func check_walk() -> void:
	var w := new_world(true)
	quiet(w)
	w.score = -300
	w.damage(Vector2(200, 60), "h")
	var rachel := w.add_friend("rachel")
	rachel.hidden = 0
	rachel.pos = w.dogs[0].pos
	w.dogs[0].press("sit")
	run(w, 61)
	expect(w.dogs.all(func(d): return d.mode == "walkies"), "sitting by Rachel leashes both dogs")
	run(w, 1500)
	expect(w.dogs.all(func(d): return d.mode != "walkies" and d.pos.y > 0), "both dogs come home")
	expect(w.tile_at(Vector2(200, 60)) == ".", "the walk fixes the yard")
	expect(w.score >= 0, "the walk clears a negative score (%d)" % w.score)


func check_planting() -> void:
	var w := new_world()
	quiet(w)
	var d := w.dogs[0]
	d.bowels = 60
	d.bladder = 60
	for action in ["dig", "poop", "pee"]:
		d.press(action)
		run(w, 70)
	expect(w.tile_at(d.feet()) == "e", "dig, poop, pee plants a seedling")
	d.move = Vector2.RIGHT
	run(w, 30)
	d.move = Vector2.ZERO
	run(w, 3700)
	expect(not w.tiles_matching("g").is_empty(), "walking away is fine and it grows")


func check_burglar() -> void:
	var w := new_world()
	quiet(w)
	w.dogs[0].press("nap")
	w.spawn_burglar()
	quiet(w)
	run(w, 2500)
	expect(w.burglar == null and w.score <= -900, "a napping dog gets robbed (%d)" % w.score)

	w = new_world()
	quiet(w)
	w.spawn_burglar()
	w.burglar.hidden = 1
	run(w, 2)
	w.burglar.pos = w.dogs[0].pos + Vector2(40, 0)
	for i in 3:
		w.dogs[0].press("bark")
		run(w, 21)
	expect(w.burglar == null or w.burglar.fleeing, "three barks scare him off")


func check_skunk() -> void:
	for far in [true, false]:
		var w := new_world()
		quiet(w)
		w.minutes = 22 * 60
		w.spawn_burglar()
		w.burglar.hidden = 1
		run(w, 2)
		w.spawn_skunk()
		w.skunk.pos = w.dogs[0].center() + Vector2(120 if far else 40, 0)
		w.burglar.pos = w.skunk.pos + Vector2(30, -16)
		w.score = 0
		w.dogs[0].press("bark")
		run(w, 1)
		if far:
			expect(w.burglar.fleeing and w.burglar.stinky and w.dogs[0].stink == 0 and w.score == Config.POINTS.skunked_burglar + Config.POINTS.night_bark, "a far bark makes the skunk spray the burglar (%d)" % w.score)
		else:
			expect(w.dogs[0].stink > 0 and not w.burglar.stinky, "a close bark gets the dog skunked instead")


func check_redemption() -> void:
	for start in [-5000, -200]:
		var w := new_world()
		quiet(w)
		w.spawn_burglar()
		w.burglar.hidden = 1
		run(w, 2)
		w.spawn_skunk()
		w.score = start
		w.skunk_burglar()
		expect(w.score == maxi(0, start + Config.POINTS.skunked_burglar), "skunking a burglar from %d ends at %d" % [start, w.score])


func check_deck() -> void:
	var w := new_world()
	quiet(w)
	var d := w.dogs[0]
	d.pos = Vector2(250, 138)
	d.bowels = 60
	expect(w.tile_at(d.feet()) == "K", "the dog is on the deck")
	d.press("poop")
	run(w, 70)
	expect(w.score == -25, "pooping on the deck costs 25 (%d)" % w.score)


func check_catches() -> void:
	for catch in [["squirrel", 75], ["rabbit", 150]]:
		var w := new_world()
		quiet(w)
		w.spawn_critter(catch[0])
		w.critters[0].pos = w.dogs[0].center()
		run(w, 1)
		expect(w.critters.is_empty() and w.score == catch[1] and not w.particles.is_empty(), "catching a %s pays %d with confetti" % catch)


func check_dream() -> void:
	var w := new_world()
	quiet(w)
	var d := w.dogs[0]
	d.press("nap")
	run(w, 900)
	expect(d.dream_bones.size() > 5, "napping fills the yard with bones (%d)" % d.dream_bones.size())
	d.press("nap")
	run(w, 1)
	expect(d.dream_bones.is_empty(), "the bones vanish when she wakes up")


func check_night_visitors() -> void:
	var santa := {}
	var hero := {}
	var w := new_world()
	w.minutes = 20 * 60
	w.dogs[0].press("nap")
	for i in 10 * 14400:
		w.update()
		w.dogs[0].bladder = 0
		w.dogs[0].bowels = 0
		for kind in w.visited:
			var v: Dictionary = w.visited[kind]
			(santa if kind == "santa" else hero)[v.night] = v.count
	var nights := range(1, 10)
	expect(nights.all(func(n): return santa.get(n) == 1), "Santa comes once every night %s" % [santa])
	expect(nights.filter(func(n): return hero.get(n) == 2).size() >= 8, "the night visitor comes twice a night %s" % [hero])


func check_two_dogs() -> void:
	var w := new_world(true)
	quiet(w)
	expect(w.dogs.size() == 2 and not w.dogs[1].blocked(w.dogs[1].pos), "Lucy starts somewhere she can stand")
	w.dogs[0].press("nap")
	w.spawn_burglar()
	quiet(w)
	w.burglar.hidden = 1
	run(w, 2)
	w.burglar.pos = w.dogs[1].pos + Vector2(20, 0)
	w.dogs[1].move = Vector2.RIGHT
	run(w, 8)
	expect(w.burglar == null and w.score > 400, "Lucy can catch him while Sadie naps (%d)" % w.score)
	w.set_second_dog(false)
	run(w, 60)
	expect(w.dogs.size() == 1, "Lucy can go inside")


func check_winter() -> void:
	var w := new_world(false, true)
	quiet(w)
	w.season_index = 2
	w.minutes = 24 * 60 - 1
	w.score = 0
	w.tidy_today = false
	run(w, 20)
	expect(w.season() == "FALL" and w.day == 2, "the season doesn't change at midnight")
	w.minutes = Config.DAWN * 60 - 1
	run(w, 20)
	expect(w.is_winter() and w.score > 0, "fall harvest pays out when winter starts (+%d)" % w.score)
	w.dogs[0].move = Vector2.RIGHT
	run(w, 40)
	expect(not w.tracks.is_empty(), "paws leave tracks in the snow")


func soak() -> void:
	var started := Time.get_ticks_msec()
	var ticks := 0
	var low := 0
	for game in 12:
		var w := new_world(game % 2 == 1, game % 3 != 0)
		for i in 30000:
			if i % 40 == 0:
				for d in w.dogs:
					d.move = Vector2.ZERO if randf() < 0.3 else Vector2.from_angle(randf() * TAU)
					d.run = randf() < 0.3
					if randf() < 0.25:
						d.press(["bark", "sit", "dig", "nap", "pee", "poop"].pick_random())
			if i % 9000 == 8999:
				w.set_second_dog(not w.second_dog)
			w.update()
			ticks += 1
			for d in w.dogs:
				if d.mode != "walkies" and (d.pos.x < 60 or d.pos.x > Config.W or d.pos.y < -4 or d.pos.y > Config.YARD_H):
					low += 1
	var spent := Time.get_ticks_msec() - started
	expect(low == 0, "dogs stay in the yard")
	print("      %d ticks, %.3f ms each" % [ticks, float(spent) / ticks])
