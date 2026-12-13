extends Node2D

signal chose(item: String)

const ROW := 12
const VISIBLE := 13
const CONTROLS := [
	["WALK", "ARROWS", "LEFT STICK"], ["RUN", "HOLD SHIFT", "HOLD ZR"], ["BARK", "SPACE OR B", "ZL OR L"],
	["SIT FOR PETS", "S OR P", "A"], ["NAP", "N", "B"], ["DIG / FILL", "D", "X"], ["PEE", "E", "Y"], ["POOP", "O", "R"],
	["PAUSE", "ESC", "+"], ["SCORING", "H", "-"], ["WHO YOU'VE MET", "T", "PAUSE MENU"], ["FULL SCREEN", "F", ""],
	["LUCY JOINS", "PAUSE MENU", "+ ON 2ND PAD"],
]
const COLUMNS := [38, 160, 256]
const SCORING := [
	["GOOD DOG", ""],
	["Catch a burglar", "+500"], ["Scare him off (3 barks)", "+100 to +400"], ["Block him till he gives up", "+50"],
	["He steps in your poop", "+150"], ["He trips in 2 holes", "+100"], ["Far bark: skunk sprays him", "+1000"],
	["Beat him while stinky", "+250 extra"], ["Bark off a hidden burglar", "+400"],
	["Pets from a friend", "+50"], ["Pets from Santa", "+1000"], ["Cat goes back inside", "+75"],
	["Catch a rabbit", "+150"], ["Catch a squirrel", "+75"], ["Save a plant from a squirrel", "+25"],
	["Eat your dinner", "+50"], ["Drink water", "+15"], ["Pee when you need to", "+20"],
	["Nap", "+1 a second"], ["Stay quiet", "+5 to +25"], ["Tidy yard all day", "+500"],
	["Fall harvest, per plant", "+5"], ["Dig, poop, pee: sunflower", "+250"], ["", ""],
	["BAD DOG", ""],
	["Burglar gets in", "-1000"], ["...and takes a package", "-1500"], ["...and takes Santa's gifts", "-2000"],
	["Sit for a burglar's pets", "-100"], ["Cat gets away", "-150"],
	["Jump on a friend", "-250"], ["Bark at a friend", "-50"], ["Bark off a hidden friend", "-150"],
	["Friend steps in your poop", "-100"], ["Rachel or Sophie does", "-500"], ["Friend trips in a hole", "-50"],
	["Eat the burger (risky!)", "-300 or +1000"], ["Get skunked", "-25 every 2 sec"], ["Ask for pets while stinky", "-50"],
	["Trample plants / tomatoes", "-30 / -50"], ["Wreck a lilac", "-100"], ["Ruin your own seedling", "-50"],
	["Ruin your own sunflower", "-250"], ["Dig a hole / dig up a plant", "-15 / -25"],
	["Pee or poop on plants", "-25"], ["Pee or poop on the deck", "-25"], ["Wear grass down to mud", "-5"],
	["Winter: muddy paws", "-5"], ["Winter: mud on the deck", "-10"], ["Bark at night", "-5"],
	["Keep barking at nothing", "-10"], ["Hold it too long", "-2 every 2 sec"], ["Summer: thirsty", "-2 every 2 sec"], ["", ""],
	["BIG STUFF", ""],
	["Fill the bark meter", "score goes to 0"], ["Scare off Rachel", "score flips"], ["Sit by Rachel: a walk", "fresh start"],
	["Skunk him when deep below 0", "back to 0"], ["Below 0", "you slow down"], ["1,000", "2x speed, points"], ["10,000", "you win!"],
]
const WHO := {
	delivery = "Delivery driver", visitor = "Guest", kid = "Sophie", neighbor = "Neighbor", rachel = "Rachel", santa = "Santa",
	hero = "Superhero", burglar = "Burglar", cat = "Cat", squirrel = "Squirrel", rabbit = "Rabbit", skunk = "Skunk",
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
	elif page == "controls":
		draw_controls()
	else:
		draw_rows()


func label(string: String, x: float, y: float, color := Color.WHITE) -> void:
	draw_string(view.FONT, Vector2(x, y + 8), string, HORIZONTAL_ALIGNMENT_LEFT, -1, 8, color)


func draw_pause() -> void:
	label("BACKYARD DOG", 144, 18, view.YELLOW)
	label("BEST SCORE %d" % best, 38, 36, Color("bfe9ff"))
	var list := items()
	for i in list.size():
		var y := 54 + i * 15
		if i == cursor:
			label(">", 92, y, view.YELLOW)
		label(list[i][1], 108, y, view.YELLOW if i == cursor else Color.WHITE)
	label("ENTER/A: SELECT   ESC/B: BACK", 76, 194, Color("b0a0d8"))


func draw_controls() -> void:
	draw_columns(["CONTROLS", "KEYBOARD", "CONTROLLER"], 16, [view.YELLOW, view.YELLOW, view.YELLOW])
	for i in CONTROLS.size():
		draw_columns(CONTROLS[i], 30 + i * ROW, [Color.WHITE, Color("bfe9ff"), Color("bfe9ff")])
	label("ESC/B: BACK", 148, 198, Color("b0a0d8"))


func draw_columns(row: Array, y: float, colors: Array) -> void:
	for i in row.size():
		label(row[i], COLUMNS[i], y, colors[i])


func draw_rows() -> void:
	label({ scoring = "HOW SCORING WORKS", met = "WHO YOU'VE MET" }[page], 38, 16, view.YELLOW)
	var list := rows()
	for i in mini(VISIBLE, list.size() - scroll):
		var row: Array = list[scroll + i]
		var y := 30 + i * ROW
		var heading: bool = page == "scoring" and row[1] == ""
		label(row[0], 38, y, view.YELLOW if heading else Color.WHITE)
		var color := Color("ff9a9a") if row[1].begins_with("-") and page == "scoring" else Color("bfe9ff")
		label(row[1], 348 - row[1].length() * 8, y, color)
	if list.size() > VISIBLE:
		label("UP/DOWN: SCROLL   ESC/B: BACK", 76, 198, Color("b0a0d8"))
	else:
		label("ESC/B: BACK", 148, 198, Color("b0a0d8"))
