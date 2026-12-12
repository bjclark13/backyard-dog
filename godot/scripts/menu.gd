extends Node2D

signal chose(item: String)

const ROW := 12
const VISIBLE := 13
const CONTROLS := [
	["LEFT STICK", "WALK"], ["ZR (HOLD)", "RUN"], ["ZL OR L", "BARK"], ["A", "SIT FOR PETS"], ["B", "NAP"],
	["X", "DIG / FILL HOLE"], ["Y", "PEE"], ["R", "POOP"], ["+", "PAUSE"], ["-", "SCORING"], ["", ""],
	["2ND CONTROLLER +", "LUCY JOINS"],
]
const SCORING := [
	["GOOD DOG", ""],
	["Catch a burglar", "+500"], ["Guard until he gives up", "+50"], ["Scare him off (3 barks)", "+100 to +400"],
	["2 barks at a gate noise", "+400 or -150"], ["He steps in your poop", "+150"], ["He trips in 2 holes", "+100"],
	["...while you're stinky", "+250 extra"], ["Scare the cat back inside", "+75"], ["Catch a rabbit", "+100"],
	["Catch a squirrel", "+50"], ["Save a plant", "+25"], ["Pets from a friend", "+50"], ["Pets from Santa", "+1000"],
	["Dinner / drink / relief", "+50/15/20"], ["Nap", "+1 a second"], ["Quiet dog", "+5 to +25"],
	["Tidy yard all day", "+500"], ["Fall harvest, per plant", "+5"], ["Dig, poop, pee: sunflower", "+250"], ["", ""],
	["BAD DOG", ""],
	["Burglar gets in", "-1000"], ["...with a package there", "-1500"], ["...with Santa's gifts", "-2000"],
	["Jump on a friend", "-250"], ["Bark at a friend", "-50"], ["Friend steps in poop", "-100"],
	["Rachel or Sophie does", "-500"], ["Friend trips in a hole", "-50"], ["Cat gets away", "-150"],
	["Ruin seedling / sunflower", "-50 / -250"], ["Trample plants / tomatoes", "-30 / -50"], ["Wreck a lilac", "-100"],
	["Dig a hole / a plant", "-15 / -25"], ["Pee or poop on plants", "-25"], ["Wear grass to mud", "-5"],
	["Eat the burger", "-300 or +1000"], ["Skunked", "-25 / 2 sec"], ["Pets while stinky", "-50"],
	["Pets from a burglar", "-100"], ["Bark at night", "-5"], ["Bark at nothing", "-10"],
	["Holding it / thirsty", "-2 / 2 sec"], ["Winter mud / on deck", "-5 / -10"], ["", ""],
	["BIG STUFF", ""],
	["Fill the bark meter", "score to 0"], ["Scare off Rachel", "score flips"], ["Walk with Rachel", "yard reset"],
	["Below 0", "slower"], ["1,000", "2x everything"], ["10,000", "you win!"],
]
const WHO := {
	delivery = "Delivery driver", visitor = "Guest", kid = "Sophie", neighbor = "Neighbor", rachel = "Rachel", santa = "Santa",
	hero = "The Possum", burglar = "Burglar", cat = "Cat", squirrel = "Squirrel", rabbit = "Rabbit", skunk = "Skunk",
}

var page := ""
var cursor := 0
var scroll := 0
var settings := {}
var best := 0
var met := {}

@onready var view: Node2D = $"../View"


func open(to_page: String) -> void:
	page = to_page
	scroll = 0
	queue_redraw()


func close() -> void:
	page = ""
	queue_redraw()


func is_open() -> bool:
	return page != ""


func items() -> Array:
	var on := func(key: String) -> String: return "ON" if settings[key] else "OFF"
	var list := [
		["resume", "RESUME"], ["lucy", "LUCY: " + on.call("lucy")], ["seasons", "SEASONS: " + on.call("seasons")],
		["rumble", "RUMBLE: " + on.call("rumble")], ["controls", "CONTROLS"], ["scoring", "HOW SCORING WORKS"],
		["met", "WHO YOU'VE MET"], ["restart", "RESTART"],
	]
	if OS.has_feature("pc"):
		list.append(["quit", "QUIT"])
	return list


func move_cursor(by: int) -> void:
	if page == "pause":
		cursor = posmod(cursor + by, items().size())
	else:
		scroll = clampi(scroll + by, 0, maxi(0, rows().size() - VISIBLE))
	queue_redraw()


func confirm() -> void:
	if page != "pause":
		back()
		return
	var item: String = items()[cursor][0]
	if item in ["controls", "scoring", "met"]:
		open(item)
	else:
		chose.emit(item)
		queue_redraw()


func back() -> void:
	if page == "pause":
		chose.emit("resume")
	else:
		open("pause")


func rows() -> Array:
	match page:
		"controls": return CONTROLS
		"scoring": return SCORING
	if met.is_empty():
		return [["Nobody yet. Get out there!", ""]]
	var list := [["", "PETS SCARED"]]
	for who in met:
		list.append([WHO.get(who, who), "%4d %6d" % [met[who].pets, met[who].scared]])
	return list


func _draw() -> void:
	if not is_open():
		return
	draw_rect(Rect2(0, 0, Config.W, Config.H), Color(0, 0, 0, 0.6))
	draw_rect(Rect2(26, 6, 332, 204), Color.BLACK)
	draw_rect(Rect2(28, 8, 328, 200), Color("3a1d6e"))
	if page == "pause":
		draw_pause()
	else:
		draw_rows()


func label(string: String, x: float, y: float, color := Color.WHITE) -> void:
	draw_string(view.FONT, Vector2(x, y + 8), string, HORIZONTAL_ALIGNMENT_LEFT, -1, 8, color)


func draw_pause() -> void:
	label("SADIE SIMULATOR", 132, 18, view.YELLOW)
	label("BEST SCORE %d" % best, 38, 36, Color("bfe9ff"))
	var list := items()
	for i in list.size():
		var y := 54 + i * 15
		if i == cursor:
			label(">", 92, y, view.YELLOW)
		label(list[i][1], 108, y, view.YELLOW if i == cursor else Color.WHITE)
	label("A: PICK   B: BACK", 124, 194, Color("b0a0d8"))


func draw_rows() -> void:
	label({ controls = "CONTROLS", scoring = "HOW SCORING WORKS", met = "WHO YOU'VE MET" }[page], 38, 16, view.YELLOW)
	var list := rows()
	for i in mini(VISIBLE, list.size() - scroll):
		var row: Array = list[scroll + i]
		var y := 30 + i * ROW
		var heading: bool = page == "scoring" and row[1] == ""
		label(row[0], 38, y, view.YELLOW if heading else Color.WHITE)
		var color := Color("ff9a9a") if row[1].begins_with("-") and page == "scoring" else Color("bfe9ff")
		label(row[1], 348 - row[1].length() * 8, y, color)
	if list.size() > VISIBLE:
		label("UP/DOWN: SCROLL   B: BACK", 92, 198, Color("b0a0d8"))
	else:
		label("B: BACK", 164, 198, Color("b0a0d8"))
