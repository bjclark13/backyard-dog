extends Node

const RATE := 22050
const LOUDER := 4.0
const VOICES := 8

# Each note: [start, frequency, seconds, wave, volume, slide to (0 = none)]
var streams := {}
var players: Array[AudioStreamPlayer] = []
var next := 0


func _ready() -> void:
	for i in VOICES:
		var p := AudioStreamPlayer.new()
		add_child(p)
		players.append(p)
	var angel := tune([784, 988, 1175, 1568, 1175, 1568, 2093], 0.12)
	var great := tune([523, 659, 784, 1047, 784, 1047], 0.08)
	streams = {
		bark = render([[0.0, 320, 0.07, "square", 0.08, 160], [0.09, 300, 0.09, "square", 0.08, 130]]),
		yap = render([[0.0, 620, 0.05, "square", 0.07, 360], [0.08, 660, 0.06, "square", 0.07, 340]]),
		good = render(tune([523, 659, 784], 0.09)),
		great = render(great),
		bad = render([[0.0, 140, 0.25, "sawtooth", 0.06, 60]]),
		wipeout = render(tune([392, 330, 262, 196, 131], 0.14)),
		thud = render([[0.0, 90, 0.12, "square", 0.07, 60]]),
		crunch = render([[0.0, 180, 0.04, "triangle", 0.05, 0], [0.2, 160, 0.04, "triangle", 0.05, 0]]),
		creak = render([[0.0, 300, 0.35, "sawtooth", 0.025, 520]]),
		rustle = render([[0.0, 1800, 0.06, "triangle", 0.02, 1100]]),
		alarm = render(tune([880, 660, 880, 660], 0.12)),
		angel = render(angel),
		win = render(angel + great.map(func(n): return [n[0] + 1.0] + n.slice(1))),
	}


func play(sound: String) -> void:
	players[next].stream = streams[sound]
	players[next].play()
	next = (next + 1) % VOICES


func tune(notes: Array, step: float) -> Array:
	var out := []
	for i in notes.size():
		out.append([i * step, notes[i], step, "square", 0.06, 0])
	return out


func render(notes: Array) -> AudioStreamWAV:
	var length := 0.0
	for n in notes:
		length = maxf(length, n[0] + n[2])
	var mix := PackedFloat32Array()
	mix.resize(ceili(length * RATE) + 1)
	for n in notes:
		var samples := int(n[2] * RATE)
		var first := int(n[0] * RATE)
		var phase := 0.0
		for i in samples:
			var at := float(i) / samples
			var freq: float = n[1] * pow(float(n[5]) / n[1], at) if n[5] else float(n[1])
			phase = fmod(phase + freq / RATE, 1.0)
			mix[first + i] += wave(n[3], phase) * n[4] * pow(0.001 / n[4], at)
	var data := PackedByteArray()
	data.resize(mix.size() * 2)
	for i in mix.size():
		data.encode_s16(i * 2, int(clampf(mix[i] * LOUDER, -1.0, 1.0) * 32767))
	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = RATE
	stream.data = data
	return stream


func wave(type: String, phase: float) -> float:
	match type:
		"square": return 1.0 if phase < 0.5 else -1.0
		"sawtooth": return phase * 2.0 - 1.0
		_: return 1.0 - 4.0 * absf(phase - 0.5)
