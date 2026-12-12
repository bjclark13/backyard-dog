class_name Visitor
extends RefCounted

var kind := ""
var pos := Vector2.ZERO
var dir := 1
var from := Vector2.ZERO
var path: Array = []
var step := 1
var wait := 0
var hidden := 0
var silent := false
var cue := ""
var shown_at := 0
var barked := 0
var startled := 0
var frozen := 0
var fleeing := false
var gone := false

var route: Array[Vector2] = []
var route_version := -1
var avoid_dogs := true
var slip := 0
var anchored := false
var anchor := Vector2.ZERO
var anchor_tick := 0
var trips := 0
var tripped_at := -1
var slowed := 0
var stinky := false
var stalled := 0
var chose_entry := false

var has_box := false
var hunting := false
var leash := false
var touched := false
var petted := {}

var last_print := Vector2.INF
var left_foot := false


static func stop(at: Vector2, wait_ticks := 0, drops := false) -> Dictionary:
	return { pos = at, wait = wait_ticks, drop = drops }


func feet() -> Vector2:
	return pos + Config.PERSON_FEET


func center() -> Vector2:
	return pos + Vector2(12, 16)


func over_head(lift := 10) -> Vector2:
	return pos + Vector2(12, -lift)


func box() -> Rect2:
	return Rect2(pos + Vector2(4, 4), Vector2(16, 28))


func on_last_leg() -> bool:
	return step == path.size() - 1


func set_path(stops: Array, first_step := 0) -> void:
	path = stops
	step = first_step
	wait = 0
	route.clear()


func skip_leg() -> void:
	step += 1
	route.clear()


func is_family() -> bool:
	return kind == "rachel" or kind == "kid"


func cue_spot() -> Vector2:
	var start: Vector2 = path[0].pos
	return Vector2(minf(Config.W - 10, start.x + 12), maxf(6, start.y + 16))
