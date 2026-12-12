extends SceneTree

# godot --headless --path godot -s tests/pads.gd

var failed := 0
var main: Node


func _initialize() -> void:
	main = load("res://main.tscn").instantiate()
	main.save_path = "user://test.cfg"
	root.add_child(main)
	await process_frame
	main.set_physics_process(false)
	main.menu.close()
	main.pads = [0, 1]
	var w: World = main.world
	if w.second_dog:
		main.choose("lucy")

	press(0, JOY_BUTTON_B)
	expect(w.dogs[0].mode == "beg", "right-hand button (Nintendo A) sits")
	press(1, JOY_BUTTON_B)
	expect(w.dogs.size() == 1, "a second pad does nothing until it joins")
	press(1, JOY_BUTTON_START)
	expect(w.dogs.size() == 2 and not main.menu.is_open(), "+ on the second pad brings Lucy out")
	press(1, JOY_BUTTON_A)
	expect(w.dogs[1].mode == "nap" and w.dogs[0].mode == "beg", "the second pad drives only Lucy")
	trigger(1, 0.9)
	trigger(1, 1.0)
	expect(w.dogs[1].barks.size() == 1, "one ZL squeeze is one bark")
	main.pads = [0]
	expect(main.dog_for_pad(0) == w.dogs[1], "with one pad, it drives Lucy and the keyboard drives Sadie")

	press(0, JOY_BUTTON_START)
	expect(main.menu.is_open(), "+ pauses")
	main.menu.move_cursor(2)
	var seasons: bool = w.seasons_on
	press(0, JOY_BUTTON_B)
	expect(w.seasons_on != seasons, "the menu toggles seasons")
	for item in main.menu.items():
		if item[0] in ["controls", "scoring", "met"]:
			main.menu.open(item[0])
			main.menu.move_cursor(999)
			await process_frame
	press(0, JOY_BUTTON_A)
	press(0, JOY_BUTTON_A)
	expect(not main.menu.is_open(), "B backs out to the game")

	main.best = 1234
	main.count_meeting("santa", "pets")
	main.save()
	main.best = 0
	main.load_save()
	expect(main.best == 1234 and main.met.santa.pets >= 1, "best score and meetings are saved")
	DirAccess.remove_absolute(main.save_path)
	main.queue_free()
	await process_frame
	print("FAILED: %d" % failed if failed else "ALL PASSED")
	quit(1 if failed else 0)


func expect(ok: bool, what: String) -> void:
	print(("ok    " if ok else "FAIL  ") + what)
	failed += 0 if ok else 1


func press(device: int, button: JoyButton) -> void:
	var event := InputEventJoypadButton.new()
	event.device = device
	event.button_index = button
	event.pressed = true
	main._input(event)


func trigger(device: int, value: float) -> void:
	var event := InputEventJoypadMotion.new()
	event.device = device
	event.axis = JOY_AXIS_TRIGGER_LEFT
	event.axis_value = value
	main._input(event)
