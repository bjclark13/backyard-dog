class_name Config

const TILE := 16
const COLS := 24
const ROWS := 12
const HUD := 24
const W := COLS * TILE
const YARD_H := ROWS * TILE
const H := YARD_H + HUD
const YARD_X := 5 * TILE
const GATE_X := 13 * TILE
const HALO_SCORE := 1000
const LEGEND_SCORE := 10000

const SPEED := {
	walk = 1.6, chase = 2.8, skunk = 0.35, skunk_leaving = 0.7, burglar = 0.5,
	cat_sneak = 0.35, cat_flee = 1.8, hero_hunting = 1.4,
}

const POINTS := {
	cat_home = 75, burglar = 500, hero_catch = 250, scare_burglar = 25, nap = 1, quiet_dog = 5,
	trample_garden = -30, trample_tomato = -50, trample_lilac = -100, plant_grew = 250,
	ruin_seedling = -50, ruin_plant = -250, dig_grass = -15, dig_garden = -25, dig_again = -5,
	nuisance_bark = -10, night_bark = -5, bark_at_friend = -50, jump_on_friend = -250, tidy_day = 500,
	pets = 50, pets_from_burglar = -100, scare_off_burglar = 100, fast_scare_bonus = 300,
	cat_got_away = -150, stinky = -25, stinky_pets = -50, thirsty = -2, muddy_deck = -10, harvest = 5,
	holding_it = -2, saved_plant = 25, drink = 15, pee_relief = 20, dead_grass = -20, pee_on_plants = -25,
	pee_on_deck = -25, poop_on_deck = -25, mud = -5, food = 50, worth_it = 1000, poop_mine = 150, stinky_burglar = 250, skunked_burglar = 1000,
	guarded = 50, burglar_blocked = 100, ate_burger = -300, scared_off_unseen_friend = -150,
	robbed = -1000, robbed_gifts = -2000, robbed_package = -1500, poop_on_friend = -100,
	poop_on_family = -500, friend_tripped = -50, poop_on_plants = -25,
}

const BARK_METER := { per_bark = 12, at_nothing = 6, at_friend = 12, drain = 0.1, warn = 70 }
const MINUTES_PER_TICK := 0.1
const DAWN := 5
const LATE_NIGHT_VISITS_FASTER := 2.0
const RACHEL := { chance = 0.3, walk_ticks = 480 }
const GIFT_TICKS := 6000
const PACKAGE_TICKS := 3000

const SEASONS := ["SPRING", "SUMMER", "FALL", "WINTER"]
const SEASON_BANNERS := { SPRING = "SPRING! APRIL SHOWERS", SUMMER = "SUMMER! HOT DOG", FALL = "FALL! LEAVES EVERYWHERE", WINTER = "WINTER!" }
const WEATHER := {
	rain_start = 0.3, rain_stop = 0.4, summer_growth = 2, summer_refill = 2, thirst_ticks = 2400,
	fall_squirrels = 2, snow_pace = 0.8, winter_skunks = 0.5, winter_deliveries = 3, track_ticks = 2400,
	track_step = 7, max_tracks = 500, muddy_prints = 12,
}
const NIGHTLY := { santa = 1, hero = 2 }
const NIGHTLY_HURRY := [23, 6]
const NIGHTLY_RETRY_TICKS := 120

const HEARING_TICKS := 180
const HEARING_RANGE := 120.0
const FAST_SCARE_TICKS := 600
const REGROW_TICKS := 1800
const HOLE_TICKS := 10800
const SPROUT_TICKS := 3600
const LILAC_HITS := 3
const GRASS := { thin_at = 3, dead_at = 6, per_pee = 3 }
const WORN_LOOK := { walk = ["l", "w"], pee = ["y", "z"] }
const HALFWAY_BACK := { x = "s", w = "l", z = "y" }
const BLADDER := { fill = 100.0 / 7200.0, per_drink = 40, relief_at = 50, empty_at = 15, warn_at = 80 }
const POOP := { ticks = 60, lasts = 18000, step_radius = 8.0, fill = 100.0 / 9000.0, per_meal = 25, ready_at = 40, warn_at = 85 }
const PUDDLE := { lasts = 3600, radius = 12.0, slow_ticks = 90, slow_by = 0.35 }
const PEE_TICKS := 50
const DRINK_TICKS := 45
const EAT_TICKS := 60
const BOWL_REFILL_TICKS := 1800
const WORTH_IT_CHANCE := 0.2
const MEALS := [7, 18]
const COOKOUTS := [[12, 14], [17, 19]]
const STINK := { ticks = 7200, every = 120, spook_radius = 80.0, shoo_radius = 160.0, touch_radius = 30.0, spray_radius = 96.0, stays = 2400 }
const HOLDING_EVERY := 120
const DREAM := { bones = 12, every = 45, spacing = 36.0 }
const CAT := { spook_radius = 80.0, touch_radius = 34.0, scared_ticks = 120 }
const QUIET := { ticks = 600, max_streak = 5 }
const SPAWN := {
	squirrel = [480, 900], rabbit = [2400, 4200], skunk = [1800, 3600], cat = [3600, 7200],
	burglar = [3000, 4800], friend = [1500, 2700],
}
const GUARD := { radius = 56.0, patience = 480, stuck_ticks = 90, slip_ticks = 120, rethink_ticks = 30 }
const FLEE_SPEEDUP := 2.5
const NERVE := { friend = 2, burglar = 3, unseen = 2 }
const GATE_GAP_TICKS := 120
const SNEAK_CHANCE := 0.5
const SNEAK_TICKS := 50
const AVOID_RADIUS := 44.0
const TRIPS_TO_GIVE_UP := 2
const HOLE_DETOUR := 100.0
const BAD_DOG_PACE := 0.6
const PEEK_TICKS := 90

# Neighbor side: N their house, O their door, q their yard, V fence between yards.
# Our side: F fence, G gate, T tree, B lilac, P plants, L lettuce, M tomatoes, H house, W window, D back door, K deck, R grill, . grass
const MAP := [
	"NFFFF" + "FFFFFFFGGFFFFFFFFFF",
	"NqqqV" + "T..B.B............T",
	"NqqqV" + "...................",
	"NqqqV" + ".LL.............PP.",
	"NqqqV" + ".LL.............PP.",
	"OqqqV" + ".LL....MMMM.....PP.",
	"OqqqV" + ".LL....MMMM.....PP.",
	"NqqqV" + ".LL.............PP.",
	"NqqqV" + ".LL.............PP.",
	"NqqqV" + ".......KKKKKKKKKKRK",
	"NqqqV" + ".......KKKKKKKKKKKK",
	"NFFFF" + "HHWWHHHDDHHHHHHHHHH",
]
const SOLID := "FGHDWTNOqVR"
const PEOPLE_WALK_ON := ".hlwyzKGDqOegf"

const BOWL := Vector2(16 * TILE + 8, 9 * TILE + 8)
const FOOD_BOWL := Vector2(19 * TILE + 8, 9 * TILE + 8)
const BURGER := Vector2(22 * TILE + 8, 9 * TILE + 2)

const PERSON_FEET := Vector2(12, 30)
const GATE_SPOT := Vector2(GATE_X - 12, -16)
const SIDE_SPOT := Vector2(W - 4, 10 * TILE + 8 - 30)
const DOOR_SPOT := Vector2(GATE_X - 12, 146)
const WINDOW_SPOT := Vector2(8 * TILE - 12, 146)
const NEIGHBOR_DOOR := Vector2(-6, 74)
const TREES := [Vector2(YARD_X + 8, 22), Vector2(W - 8, 22)]
const CAT_ESCAPES := [Vector2(GATE_X, 10), Vector2(YARD_X + 4, 4 * TILE + 8), Vector2(W - 6, 3 * TILE + 8)]
const CAT_DOOR := Vector2(GATE_X, 168)

const DOGS := [
	{ name = "SADIE", art = "dog", bark = "bark", start = Vector2(192, 100) },
	{ name = "LUCY", art = "lucy", bark = "yap", start = Vector2(GATE_X - 16, 148) },
]

const FRIENDS := {
	delivery = { label = "DELIVERY DRIVER", hours = [8, 21], exit = GATE_SPOT, speed = 0.7 },
	visitor = { label = "GUEST", hours = [9, 23], exit = GATE_SPOT, speed = 0.5 },
	kid = { label = "SOPHIE", hours = [8, 20], exit = DOOR_SPOT, speed = 0.6 },
	neighbor = { label = "NEIGHBOR", hours = [7, 22], exit = NEIGHBOR_DOOR, speed = 0.4 },
	rachel = { label = "RACHEL", hours = [9, 18], exit = DOOR_SPOT, speed = 0.5 },
	santa = { label = "SANTA", hours = [21, 6], exit = GATE_SPOT, speed = 0.5 },
	hero = { label = "SUPERHERO", hours = [21, 6], exit = SIDE_SPOT, speed = 0.8 },
}
const PET_AGAIN_TICKS := { kid = 300 }

const CRITTERS := {
	squirrel = { label = "SQUIRREL", eats = "PM", hours = [6, 20], munch = 90, max = 2, caught = 75, ate = -5, roam = 0.8, flee = 2.2, scared = 2.4, home = 1.8 },
	rabbit = { label = "RABBIT", eats = "L", hours = [6, 21], munch = 120, max = 1, caught = 150, ate = -10, roam = 1.3, flee = 2.6, scared = 3.0, home = 2.6 },
}

const RAINBOW := [Color("ff5a5a"), Color("ffa64d"), Color("ffe14d"), Color("8fd14f"), Color("4dc3ff"), Color("b07cff")]


static func in_hours(h: float, hours: Array) -> bool:
	if hours[0] < hours[1]:
		return h >= hours[0] and h < hours[1]
	return h >= hours[0] or h < hours[1]


static func between(span: Array) -> float:
	return randf_range(span[0], span[1])


static func tile_point(c: int, r: int) -> Vector2:
	return Vector2(c * TILE + 8, r * TILE + 8) - PERSON_FEET


static func tile_of(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x / TILE), floori(p.y / TILE))
