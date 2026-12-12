extends Node

const DEADZONE := 0.35
const TRIGGER := 0.4
const REPEAT_DELAY := 0.35
const REPEAT_EVERY := 0.12

# Godot names buttons by position, so JOY_BUTTON_B is the right-hand one: A on a Nintendo controller.
const PAD_ACTIONS := {
	JOY_BUTTON_B: "sit", JOY_BUTTON_A: "nap", JOY_BUTTON_Y: "dig", JOY_BUTTON_X: "pee",
	JOY_BUTTON_LEFT_SHOULDER: "bark", JOY_BUTTON_RIGHT_SHOULDER: "poop",
}
const KEY_ACTIONS := {
	KEY_SPACE: "bark", KEY_B: "bark", KEY_S: "sit", KEY_P: "sit", KEY_N: "nap", KEY_D: "dig", KEY_E: "pee", KEY_O: "poop",
}

var save_path := "user://sadie.cfg"
var pads: Array = []
var world := World.new()
var settings := { lucy = false, seasons = true, rumble = true }
var best := 0
var met := {}
var triggers_down := {}
var menu_direction := 0
var repeat_in := 0.0

@onready var view: Node2D = $View
@onready var menu: Node2D = $Menu
@onready var sfx: Node = $Sfx


func _ready() -> void:
	load_save()
	menu.settings = settings
	menu.met = met
	menu.chose.connect(choose)
	view.world = world
	world.seasons_on = settings.seasons
	world.second_dog = settings.lucy
	world.sound.connect(sfx.play)
	world.rumble.connect(rumble)
	world.met.connect(count_meeting)
	world.reset()
	pads = Input.get_connected_joypads()
	Input.joy_connection_changed.connect(_on_pad_changed)


func _exit_tree() -> void:
	world.dogs.clear()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST or what == NOTIFICATION_APPLICATION_PAUSED:
		save()
	elif what == NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		pause()


func _physics_process(_delta: float) -> void:
	if menu.is_open():
		return
	for d in world.dogs:
		read_movement(d)
	world.update()
	best = maxi(best, world.best)


func _process(delta: float) -> void:
	if menu.is_open():
		scroll_menu(delta)


func _input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		press_key(event.keycode)
	elif event is InputEventJoypadButton and event.pressed:
		press_pad(event.device, event.button_index)
	elif event is InputEventJoypadMotion and event.axis == JOY_AXIS_TRIGGER_LEFT:
		var down: bool = event.axis_value > TRIGGER
		if down and not triggers_down.get(event.device, false):
			act(event.device, "bark")
		triggers_down[event.device] = down


# --- who is holding what ---


func dog_for_pad(device: int) -> Dog:
	var slot := pads.find(device)
	if world.second_dog and pads.size() == 1:
		slot = 1
	return world.dogs[slot] if slot >= 0 and slot < world.dogs.size() else null


func pads_for_dog(d: Dog) -> Array:
	return pads.filter(func(device): return dog_for_pad(device) == d)


func read_movement(d: Dog) -> void:
	var move := Vector2.ZERO
	d.run = false
	if d.index == 0:
		move = arrow_keys()
		d.run = Input.is_key_pressed(KEY_SHIFT)
	for device in pads_for_dog(d):
		move += pad_direction(device)
		d.run = d.run or Input.get_joy_axis(device, JOY_AXIS_TRIGGER_RIGHT) > TRIGGER
	d.move = move.limit_length()


func arrow_keys() -> Vector2:
	return Vector2(
		float(Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_key_pressed(KEY_LEFT)),
		float(Input.is_key_pressed(KEY_DOWN)) - float(Input.is_key_pressed(KEY_UP)))


func pad_direction(device: int) -> Vector2:
	var stick := Vector2(Input.get_joy_axis(device, JOY_AXIS_LEFT_X), Input.get_joy_axis(device, JOY_AXIS_LEFT_Y))
	if stick.length() < DEADZONE:
		stick = Vector2.ZERO
	return stick + Vector2(
		float(Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_RIGHT)) - float(Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_LEFT)),
		float(Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_DOWN)) - float(Input.is_joy_button_pressed(device, JOY_BUTTON_DPAD_UP)))


func act(device: int, action: String) -> void:
	var d := dog_for_pad(device)
	if d and not menu.is_open():
		d.press(action)


# --- buttons ---


func press_pad(device: int, button: int) -> void:
	if menu.is_open():
		match button:
			JOY_BUTTON_B: menu.confirm()
			JOY_BUTTON_A, JOY_BUTTON_START, JOY_BUTTON_BACK: menu.back()
	elif button == JOY_BUTTON_START and dog_for_pad(device) == null:
		choose("lucy")
	elif button == JOY_BUTTON_START:
		pause()
	elif button == JOY_BUTTON_BACK:
		pause("scoring")
	elif button in PAD_ACTIONS:
		act(device, PAD_ACTIONS[button])


func press_key(key: int) -> void:
	if key == KEY_F:
		toggle_fullscreen()
	elif menu.is_open():
		match key:
			KEY_ENTER, KEY_SPACE: menu.confirm()
			KEY_ESCAPE, KEY_BACKSPACE: menu.back()
	elif key == KEY_ESCAPE or key == KEY_ENTER:
		pause()
	elif key == KEY_H:
		pause("scoring")
	elif key == KEY_T:
		pause("met")
	elif key in KEY_ACTIONS:
		world.dogs[0].press(KEY_ACTIONS[key])


func toggle_fullscreen() -> void:
	var full := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_FULLSCREEN
	DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_WINDOWED if full else DisplayServer.WINDOW_MODE_FULLSCREEN)


func scroll_menu(delta: float) -> void:
	var y := arrow_keys().y
	for device in pads:
		y += pad_direction(device).y
	var direction := int(signf(y)) if absf(y) > 0.5 else 0
	repeat_in -= delta
	if direction == 0:
		menu_direction = 0
	elif direction != menu_direction or repeat_in <= 0:
		repeat_in = REPEAT_DELAY if direction != menu_direction else REPEAT_EVERY
		menu_direction = direction
		menu.move_cursor(direction)


func pause(page := "pause") -> void:
	if menu.is_open():
		return
	menu.best = best
	menu.cursor = 0
	menu.open(page)
	save()


func choose(item: String) -> void:
	match item:
		"resume": menu.close()
		"lucy":
			settings.lucy = not settings.lucy
			world.set_second_dog(settings.lucy)
		"seasons":
			settings.seasons = not settings.seasons
			world.set_seasons(settings.seasons)
		"rumble":
			settings.rumble = not settings.rumble
			rumble(World.EVERYONE, 0.5, 0.5, 0.2)
		"restart":
			world.reset()
			menu.close()
		"quit":
			save()
			get_tree().quit()
	save()


func _on_pad_changed(_device: int, connected: bool) -> void:
	pads = Input.get_connected_joypads()
	if not connected:
		pause()


func rumble(dog_index: int, weak: float, strong: float, seconds: float) -> void:
	if not settings.rumble:
		return
	for d in world.dogs:
		if dog_index == World.EVERYONE or dog_index == d.index:
			for device in pads_for_dog(d):
				Input.start_joy_vibration(device, weak, strong, seconds)


# --- saving ---


func count_meeting(who: String, what: String) -> void:
	if who not in met:
		met[who] = { pets = 0, scared = 0 }
	met[who][what] += 1


func load_save() -> void:
	var file := ConfigFile.new()
	if file.load(save_path) != OK:
		return
	best = file.get_value("scores", "best", 0)
	met = file.get_value("scores", "met", {})
	for key in settings:
		settings[key] = file.get_value("settings", key, settings[key])


func save() -> void:
	var file := ConfigFile.new()
	file.set_value("scores", "best", best)
	file.set_value("scores", "met", met)
	for key in settings:
		file.set_value("settings", key, settings[key])
	file.save(save_path)
