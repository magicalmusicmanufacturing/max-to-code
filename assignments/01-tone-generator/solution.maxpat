{
	"patcher": {
		"fileversion": 1,
		"appversion": {
			"major": 9,
			"minor": 0,
			"revision": 0,
			"architecture": "x64",
			"modernui": 1
		},
		"classnamespace": "box",
		"rect": [
			80.0,
			80.0,
			1010.0,
			960.0
		],
		"bglocked": 1,
		"openinpresentation": 0,
		"default_fontsize": 12.0,
		"default_fontface": 0,
		"default_fontname": "Arial",
		"gridonopen": 1,
		"gridsize": [
			15.0,
			15.0
		],
		"gridsnaponopen": 1,
		"objectsnaponopen": 1,
		"statusbarvisible": 2,
		"toolbarvisible": 1,
		"lefttoolbarpinned": 0,
		"toptoolbarpinned": 0,
		"righttoolbarpinned": 0,
		"bottomtoolbarpinned": 0,
		"toolbars_unpinned_last_save": 0,
		"tallnewobj": 0,
		"boxanimatetime": 200,
		"enablehscroll": 1,
		"enablevscroll": 1,
		"devicewidth": 0.0,
		"description": "Assignment 1: Tone generator (solution). max-to-code teaching materials.",
		"digest": "",
		"tags": "",
		"style": "",
		"subpatcher_template": "",
		"assistshowspatchername": 0,
		"boxes": [
			{
				"box": {
					"id": "obj-1",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						15.0,
						760.0,
						27.0
					],
					"text": "Assignment 1: Tone generator (solution)",
					"numinlets": 1,
					"numoutlets": 0,
					"fontsize": 18.0,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-2",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						47.0,
						760.0,
						34.0
					],
					"text": "To hear it: 1) Turn your speakers or headphones DOWN first. 2) Lock the patch (Cmd-E / Ctrl-E). 3) Click the speaker button (ezdac~) to turn audio on. 4) Click a key. Volume starts at -20 dB.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-3",
					"maxclass": "panel",
					"patching_rect": [
						20.0,
						88.0,
						665.0,
						308.0
					],
					"numinlets": 1,
					"numoutlets": 0,
					"background": 1,
					"mode": 0,
					"bgcolor": [
						0.5,
						0.5,
						0.5,
						0.12
					],
					"border": 1,
					"bordercolor": [
						0.6,
						0.6,
						0.6,
						0.7
					],
					"rounded": 10
				}
			},
			{
				"box": {
					"id": "obj-4",
					"maxclass": "panel",
					"patching_rect": [
						20.0,
						402.0,
						665.0,
						200.0
					],
					"numinlets": 1,
					"numoutlets": 0,
					"background": 1,
					"mode": 0,
					"bgcolor": [
						0.5,
						0.5,
						0.5,
						0.12
					],
					"border": 1,
					"bordercolor": [
						0.6,
						0.6,
						0.6,
						0.7
					],
					"rounded": 10
				}
			},
			{
				"box": {
					"id": "obj-5",
					"maxclass": "panel",
					"patching_rect": [
						692.0,
						88.0,
						303.0,
						362.0
					],
					"numinlets": 1,
					"numoutlets": 0,
					"background": 1,
					"mode": 0,
					"bgcolor": [
						0.5,
						0.5,
						0.5,
						0.12
					],
					"border": 1,
					"bordercolor": [
						0.6,
						0.6,
						0.6,
						0.7
					],
					"rounded": 10
				}
			},
			{
				"box": {
					"id": "obj-6",
					"maxclass": "panel",
					"patching_rect": [
						20.0,
						612.0,
						975.0,
						255.0
					],
					"numinlets": 1,
					"numoutlets": 0,
					"background": 1,
					"mode": 0,
					"bgcolor": [
						0.5,
						0.5,
						0.5,
						0.12
					],
					"border": 1,
					"bordercolor": [
						0.6,
						0.6,
						0.6,
						0.7
					],
					"rounded": 10
				}
			},
			{
				"box": {
					"id": "obj-7",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						95.0,
						650.0,
						20.0
					],
					"text": "1. PITCH: kslider (an on-screen keyboard) sends a MIDI note number. mtof turns it into Hz.",
					"numinlets": 1,
					"numoutlets": 0,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-8",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						128.0,
						120.0,
						48.0
					],
					"text": "Reference pitch: the A4 box (Hz), 415-466.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 3
				}
			},
			{
				"box": {
					"id": "obj-9",
					"maxclass": "kslider",
					"patching_rect": [
						160.0,
						128.0,
						336.0,
						53.0
					],
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"int",
						"int"
					],
					"parameter_enable": 0
				}
			},
			{
				"box": {
					"id": "obj-10",
					"maxclass": "newobj",
					"patching_rect": [
						30.0,
						178.0,
						60.0,
						22.0
					],
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-11",
					"maxclass": "message",
					"patching_rect": [
						30.0,
						206.0,
						35.0,
						22.0
					],
					"text": "440",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-12",
					"maxclass": "flonum",
					"patching_rect": [
						30.0,
						234.0,
						60.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"",
						"bang"
					],
					"parameter_enable": 0,
					"format": 6,
					"minimum": 415.0,
					"maximum": 466.0
				}
			},
			{
				"box": {
					"id": "obj-13",
					"maxclass": "newobj",
					"patching_rect": [
						30.0,
						266.0,
						45.0,
						22.0
					],
					"text": "t b f",
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"bang",
						"float"
					]
				}
			},
			{
				"box": {
					"id": "obj-14",
					"maxclass": "newobj",
					"patching_rect": [
						62.0,
						303.0,
						85.0,
						22.0
					],
					"text": "prepend base",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-15",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						330.0,
						125.0,
						62.0
					],
					"text": "t b f: sets A4 first, then re-sends the note so the Hz updates.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 4
				}
			},
			{
				"box": {
					"id": "obj-16",
					"maxclass": "newobj",
					"patching_rect": [
						250.0,
						190.0,
						60.0,
						22.0
					],
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-17",
					"maxclass": "message",
					"patching_rect": [
						250.0,
						218.0,
						30.0,
						22.0
					],
					"text": "60",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-18",
					"maxclass": "number",
					"patching_rect": [
						160.0,
						296.0,
						50.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"",
						"bang"
					],
					"parameter_enable": 0,
					"minimum": 0,
					"maximum": 127
				}
			},
			{
				"box": {
					"id": "obj-19",
					"maxclass": "comment",
					"patching_rect": [
						220.0,
						296.0,
						440.0,
						34.0
					],
					"text": "<- MIDI note box: the note number (whole number, 0-127). Middle C = 60.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-20",
					"maxclass": "newobj",
					"patching_rect": [
						160.0,
						335.0,
						95.0,
						22.0
					],
					"text": "mtof @base 440",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-21",
					"maxclass": "comment",
					"patching_rect": [
						265.0,
						335.0,
						410.0,
						34.0
					],
					"text": "mtof: MIDI note number -> frequency in Hz. @base sets the Hz of A4.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-22",
					"maxclass": "flonum",
					"patching_rect": [
						160.0,
						370.0,
						80.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"",
						"bang"
					],
					"parameter_enable": 0,
					"format": 6
				}
			},
			{
				"box": {
					"id": "obj-23",
					"maxclass": "comment",
					"patching_rect": [
						250.0,
						370.0,
						420.0,
						20.0
					],
					"text": "<- Hz box: the frequency in Hz, a decimal number (flonum).",
					"numinlets": 1,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-24",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						405.0,
						640.0,
						20.0
					],
					"text": "2. OSCILLATORS: four wave shapes all play the same frequency.",
					"numinlets": 1,
					"numoutlets": 0,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-25",
					"maxclass": "newobj",
					"patching_rect": [
						259.0,
						440.0,
						50.0,
						22.0
					],
					"text": "cycle~",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-26",
					"maxclass": "comment",
					"patching_rect": [
						259.0,
						465.0,
						90.0,
						20.0
					],
					"text": "sine",
					"numinlets": 1,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-27",
					"maxclass": "newobj",
					"patching_rect": [
						358.0,
						440.0,
						50.0,
						22.0
					],
					"text": "saw~",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-28",
					"maxclass": "comment",
					"patching_rect": [
						358.0,
						465.0,
						90.0,
						20.0
					],
					"text": "sawtooth",
					"numinlets": 1,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-29",
					"maxclass": "newobj",
					"patching_rect": [
						457.0,
						440.0,
						50.0,
						22.0
					],
					"text": "rect~",
					"numinlets": 3,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-30",
					"maxclass": "comment",
					"patching_rect": [
						457.0,
						465.0,
						90.0,
						20.0
					],
					"text": "square",
					"numinlets": 1,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-31",
					"maxclass": "newobj",
					"patching_rect": [
						556.0,
						440.0,
						50.0,
						22.0
					],
					"text": "tri~",
					"numinlets": 3,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-32",
					"maxclass": "comment",
					"patching_rect": [
						556.0,
						465.0,
						90.0,
						20.0
					],
					"text": "triangle",
					"numinlets": 1,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-33",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						440.0,
						120.0,
						76.0
					],
					"text": "3. WAVEFORM: the menu picks which wave goes through selector~. Item 0 (off) = silence.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 5,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-34",
					"maxclass": "newobj",
					"patching_rect": [
						160.0,
						432.0,
						60.0,
						22.0
					],
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-35",
					"maxclass": "message",
					"patching_rect": [
						160.0,
						460.0,
						25.0,
						22.0
					],
					"text": "1",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-36",
					"maxclass": "umenu",
					"patching_rect": [
						160.0,
						492.0,
						95.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 3,
					"outlettype": [
						"int",
						"",
						""
					],
					"parameter_enable": 0,
					"items": [
						"off",
						",",
						"sine",
						",",
						"sawtooth",
						",",
						"square",
						",",
						"triangle"
					]
				}
			},
			{
				"box": {
					"id": "obj-37",
					"maxclass": "comment",
					"patching_rect": [
						262.0,
						492.0,
						150.0,
						20.0
					],
					"text": "<- Waveform menu",
					"numinlets": 1,
					"numoutlets": 0,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-38",
					"maxclass": "newobj",
					"patching_rect": [
						160.0,
						537.0,
						403.0,
						22.0
					],
					"text": "selector~ 4 1",
					"numinlets": 5,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-39",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						525.0,
						125.0,
						48.0
					],
					"text": "selector~ 4 1: 4 inputs, input 1 open at start.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 3
				}
			},
			{
				"box": {
					"id": "obj-40",
					"maxclass": "comment",
					"patching_rect": [
						700.0,
						95.0,
						280.0,
						20.0
					],
					"text": "4. VOLUME (GAIN): always ramped",
					"numinlets": 1,
					"numoutlets": 0,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-41",
					"maxclass": "comment",
					"patching_rect": [
						700.0,
						117.0,
						280.0,
						62.0
					],
					"text": "Volume is set in decibels (dB). dbtoa turns dB into amplitude (a number from 0 to 1). line~ glides to the new value over the ramp time, so there are no clicks.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 4
				}
			},
			{
				"box": {
					"id": "obj-42",
					"maxclass": "comment",
					"patching_rect": [
						700.0,
						198.0,
						145.0,
						34.0
					],
					"text": "Volume (dB) box, -70 to 0",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-43",
					"maxclass": "comment",
					"patching_rect": [
						850.0,
						198.0,
						145.0,
						34.0
					],
					"text": "Ramp time box (ms), 5-200",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-44",
					"maxclass": "newobj",
					"patching_rect": [
						700.0,
						236.0,
						60.0,
						22.0
					],
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-45",
					"maxclass": "newobj",
					"patching_rect": [
						850.0,
						236.0,
						60.0,
						22.0
					],
					"text": "loadbang",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-46",
					"maxclass": "message",
					"patching_rect": [
						700.0,
						264.0,
						35.0,
						22.0
					],
					"text": "-20",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-47",
					"maxclass": "message",
					"patching_rect": [
						850.0,
						264.0,
						30.0,
						22.0
					],
					"text": "20",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-48",
					"maxclass": "flonum",
					"patching_rect": [
						700.0,
						296.0,
						60.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"",
						"bang"
					],
					"parameter_enable": 0,
					"format": 6,
					"minimum": -70.0,
					"maximum": 0.0
				}
			},
			{
				"box": {
					"id": "obj-49",
					"maxclass": "number",
					"patching_rect": [
						850.0,
						296.0,
						50.0,
						22.0
					],
					"numinlets": 1,
					"numoutlets": 2,
					"outlettype": [
						"",
						"bang"
					],
					"parameter_enable": 0,
					"minimum": 5,
					"maximum": 200
				}
			},
			{
				"box": {
					"id": "obj-50",
					"maxclass": "newobj",
					"patching_rect": [
						700.0,
						332.0,
						50.0,
						22.0
					],
					"text": "dbtoa",
					"numinlets": 1,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-51",
					"maxclass": "newobj",
					"patching_rect": [
						700.0,
						368.0,
						75.0,
						22.0
					],
					"text": "pack f 20",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-52",
					"maxclass": "comment",
					"patching_rect": [
						785.0,
						368.0,
						200.0,
						34.0
					],
					"text": "pack f 20: joins volume + ramp time, like 0.1 20",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-53",
					"maxclass": "newobj",
					"patching_rect": [
						700.0,
						414.0,
						45.0,
						22.0
					],
					"text": "line~",
					"numinlets": 2,
					"numoutlets": 2,
					"outlettype": [
						"signal",
						"bang"
					]
				}
			},
			{
				"box": {
					"id": "obj-54",
					"maxclass": "comment",
					"patching_rect": [
						755.0,
						414.0,
						225.0,
						34.0
					],
					"text": "line~: slides smoothly to the new volume over the ramp time.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-55",
					"maxclass": "newobj",
					"patching_rect": [
						620.0,
						655.0,
						45.0,
						22.0
					],
					"text": "*~ 0.",
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						"signal"
					]
				}
			},
			{
				"box": {
					"id": "obj-56",
					"maxclass": "comment",
					"patching_rect": [
						675.0,
						650.0,
						300.0,
						34.0
					],
					"text": "*~ multiplies the wave by the volume. Volume goes into the RIGHT inlet.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-57",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						620.0,
						560.0,
						34.0
					],
					"text": "5. OUTPUT: click the speaker to turn audio (DSP) on or off. Watch the wave and its spectrum.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2,
					"fontface": 1
				}
			},
			{
				"box": {
					"id": "obj-58",
					"maxclass": "scope~",
					"patching_rect": [
						160.0,
						700.0,
						180.0,
						120.0
					],
					"numinlets": 2,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-59",
					"maxclass": "spectroscope~",
					"patching_rect": [
						360.0,
						700.0,
						220.0,
						120.0
					],
					"numinlets": 2,
					"numoutlets": 1,
					"outlettype": [
						""
					]
				}
			},
			{
				"box": {
					"id": "obj-60",
					"maxclass": "ezdac~",
					"patching_rect": [
						620.0,
						700.0,
						45.0,
						45.0
					],
					"numinlets": 2,
					"numoutlets": 0
				}
			},
			{
				"box": {
					"id": "obj-61",
					"maxclass": "comment",
					"patching_rect": [
						160.0,
						825.0,
						180.0,
						34.0
					],
					"text": "scope~: the shape of the wave",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-62",
					"maxclass": "comment",
					"patching_rect": [
						360.0,
						825.0,
						220.0,
						34.0
					],
					"text": "spectroscope~: which frequencies are in the sound",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-63",
					"maxclass": "comment",
					"patching_rect": [
						675.0,
						705.0,
						300.0,
						34.0
					],
					"text": "ezdac~: the speaker button. No sound? Check Options > Audio Status.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2
				}
			},
			{
				"box": {
					"id": "obj-64",
					"maxclass": "comment",
					"patching_rect": [
						30.0,
						885.0,
						760.0,
						34.0
					],
					"text": "EAR SAFETY: turn your speakers or headphones down before turning audio on. Raise the volume slowly. Never go above a comfortable level.",
					"numinlets": 1,
					"numoutlets": 0,
					"linecount": 2,
					"fontface": 1
				}
			}
		],
		"lines": [
			{
				"patchline": {
					"destination": [
						"obj-11",
						0
					],
					"source": [
						"obj-10",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-12",
						0
					],
					"source": [
						"obj-11",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-13",
						0
					],
					"source": [
						"obj-12",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-14",
						0
					],
					"source": [
						"obj-13",
						1
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-20",
						0
					],
					"source": [
						"obj-14",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-18",
						0
					],
					"source": [
						"obj-13",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-17",
						0
					],
					"source": [
						"obj-16",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-18",
						0
					],
					"source": [
						"obj-17",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-18",
						0
					],
					"source": [
						"obj-9",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-20",
						0
					],
					"source": [
						"obj-18",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-22",
						0
					],
					"source": [
						"obj-20",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-25",
						0
					],
					"source": [
						"obj-22",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-27",
						0
					],
					"source": [
						"obj-22",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-29",
						0
					],
					"source": [
						"obj-22",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-31",
						0
					],
					"source": [
						"obj-22",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-35",
						0
					],
					"source": [
						"obj-34",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-36",
						0
					],
					"source": [
						"obj-35",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-38",
						0
					],
					"source": [
						"obj-36",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-38",
						1
					],
					"source": [
						"obj-25",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-38",
						2
					],
					"source": [
						"obj-27",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-38",
						3
					],
					"source": [
						"obj-29",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-38",
						4
					],
					"source": [
						"obj-31",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-46",
						0
					],
					"source": [
						"obj-44",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-48",
						0
					],
					"source": [
						"obj-46",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-47",
						0
					],
					"source": [
						"obj-45",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-49",
						0
					],
					"source": [
						"obj-47",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-50",
						0
					],
					"source": [
						"obj-48",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-51",
						0
					],
					"source": [
						"obj-50",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-51",
						1
					],
					"source": [
						"obj-49",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-53",
						0
					],
					"source": [
						"obj-51",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-55",
						0
					],
					"source": [
						"obj-38",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-55",
						1
					],
					"source": [
						"obj-53",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-60",
						0
					],
					"source": [
						"obj-55",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-60",
						1
					],
					"source": [
						"obj-55",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-58",
						0
					],
					"source": [
						"obj-55",
						0
					]
				}
			},
			{
				"patchline": {
					"destination": [
						"obj-59",
						0
					],
					"source": [
						"obj-55",
						0
					]
				}
			}
		],
		"dependency_cache": [],
		"autosave": 0
	}
}
