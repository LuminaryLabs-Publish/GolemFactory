// Each route is four linked fronts. H hold, K hunt, C capture, M mine,
// E escort, T breach a tower, R control a marked lane, A assault, B boss.
export const chapters=[
{
 name:'Bellwater Vale', faction:'The Tithe', boss:'The Bellkeeper', element:0,
 ground:'#77924a',path:'#c4a677',edge:'#234742',water:'#26999d',sky:'#84c7be',leaf:'#357254',fog:'Pollen',
 hazard:'Rockfall',power:'Raises a stone bulwark',color:'#79e5bc',
 line:'My sister Edda built the great bell so that every forge could keep time. This morning, it rang for war.',
 end:'Inside the Bellkeeper, a scrap of Edda’s apron. Stitched into the hem is a route across the copper wastes.',
 relics:['Brass Sparrow|It sang before the bell did.','River Lens|A drop of home caught in glass.','Miller’s Wheel|A child cut nine spokes. The river wore away the tenth.','Apron Pin|Edda wore it on the day we lit the furnace.','Chime Key|This key can silence a single note.'],
 jobs:[
 ['First Spark','HKCA','The Tithe is marching down our spillway. Light the idle furnace and bring the stone guard home.'],
 ['The Empty Mill','MCHA','Millers have fled the toll road. Reopen their quarry before the Tithe can sell it back to them.'],
 ['Runaway Carts','HEKA','A runaway ore train carries the last ingots in town. Send our carriers beneath the aqueduct.'],
 ['West Sluice','CRTA','Our scouts found a side channel behind the sawmill. Cut the chains on its old floodgate.'],
 ['The Broken Span','ETCA','A brass sparrow led us to a buried crossing. Take the riveters across and shatter the toll gates.'],
 ['A Bell Without Hands','RHTB','The bronze warden rings its own ribs. Between strokes I can hear my sister counting.']]
},
{
 name:'Sunhammer Reach',faction:'Copper Riders',boss:'The Red Marshal',element:1,
 ground:'#c17b47',path:'#eec280',edge:'#833e30',water:'#459e9a',sky:'#ffca7e',leaf:'#c36334',fog:'Sand',
 hazard:'Glass wind',power:'Orders a cavalry charge',color:'#ffb25b',
 line:'A desert made of crushed clock cases. We follow the tracks of a convoy that casts no shadow.',
 end:'The Marshal’s saddle holds an invoice for ten thousand hollow cores. All consigned to a glacier.',
 relics:['Sun Dial|A whole day fits under its hand.','Glass Stirrup|The mark of a beast nobody has seen.','Amber Knot|The last tree before the wastes.','Marshal’s Seal|A copper coin made from a promise.','Dry Compass|Points at missing things.'],
 jobs:[
 ['A Well of Sparks','MKEA','The well here runs molten. Fill our molds while the Riders change mounts.'],
 ['Dust Runners','KRHA','The shadows at noon are moving east. Intercept the outriders and watch the high road.'],
 ['Ration Line','EMCA','The salt camp has a day of water left. Our slowest carriers must leave first.'],
 ['Three Red Flags','TRKA','Each of these banners marks a gun crew. Once they fall, the salt road will open.'],
 ['Tilted Mesa','RCEA','The mesa turns like a weather vane. Keep the surveyors alive long enough to plot a way down.'],
 ['A Crown of Spurs','KETB','The Marshal has welded his cavalry to his throne. Break the ring before it closes.']]
},
{
 name:'Rimevault',faction:'The Still Choir',boss:'Cantor of Ice',element:2,
 ground:'#86adbd',path:'#deeff1',edge:'#365185',water:'#4785cb',sky:'#bfdcfa',leaf:'#307389',fog:'Snow',
 hazard:'Deep freeze',power:'Freezes the leading line',color:'#91d5ff',
 line:'Beyond the copper pass the snow has a voice. It sings the cadence of our own marching feet.',
 end:'Ice cracks. Beneath the blue vault a cable carries the sound south, under the marsh.',
 relics:['Rime Feather|Frost grows away from the sun.','Choir Mask|The singer inside was a bellows.','White Coal|It burns without heat.','Ice Needle|A sliver of winter that will never thaw.','Silent Pipe|Music for the stones under the ice.'],
 jobs:[
 ['Blue Steps','CHMA','The pass is narrow and the mines are cold. Warm the steps with the weight of the army.'],
 ['The Lost Verse','ERKA','A cantor deserted with a stolen score. Deliver the sheets before the Choir catches its breath.'],
 ['Below the Glass','MCRA','We can see chambers through the ice. Open the one lit by the blue lamps.'],
 ['Winter Teeth','TKHA','The Choir has tuned the gun towers to shatter crystal. Bring them down before the high note.'],
 ['Whiteout','RETA','Lanterns have gone dark on the north road. Guide the repair train by sound.'],
 ['The Long Note','CHKB','The Cantor draws breath through a hundred chimneys. Take the vault before it exhales.']]
},
{
 name:'Mire of Lanterns',faction:'The Wick Court',boss:'The Fen Mother',element:4,
 ground:'#63586f',path:'#aa908c',edge:'#292f59',water:'#327f75',sky:'#9067a2',leaf:'#9262ad',fog:'Spores',
 hazard:'Spore cloud',power:'Heals her brood',color:'#d9a0f4',
 line:'Each floating lamp marks a core thrown away for refusing an order. The lamps have started to gather.',
 end:'The Mother gives up a memory. Edda is alive, building a heart beneath the mountain.',
 relics:['Bog Candle|An old soul keeps the flame.','Wick Scissors|Made to trim a lifetime.','Violet Cap|It sleeps when touched by sunlight.','Wisp Jar|The cork was never needed.','Mother Pearl|A lullaby held fast in resin.'],
 jobs:[
 ['The Lit Path','ECMA','A ferryman wants cores instead of coins. Cross on the roots while he counts our lanterns.'],
 ['Wick Collectors','KHRA','Scavengers are stealing lights from the banks. Keep them away from the graves.'],
 ['Sunk Garden','MTEA','An old workshop lies below the reeds. Bring back the tool chests still full of air.'],
 ['Long Shadows','RCKA','A line of false lamps turns our scouts around. Hold the true marker until dawn.'],
 ['The Pale Bridge','HTEA','The bridge grows back with every high tide. Open a path for those waiting on the far shore.'],
 ['Waking the Fen','KCRB','The oldest lamp is walking. The others flare whenever it takes a wound.']]
},
{
 name:'Cinder Caldera',faction:'Ash Legion',boss:'The Kiln Tyrant',element:3,
 ground:'#64504c',path:'#a97b5e',edge:'#342335',water:'#ff5921',sky:'#e57748',leaf:'#9c3629',fog:'Ash',
 hazard:'Magma burst',power:'Burns every occupied road',color:'#ff8960',
 line:'Inside the volcano, the Legion pours the memories of the dead into identical red molds.',
 end:'We tear the mold in half. The casting inside has my face. Edda has been trying to call me.',
 relics:['Black Crucible|A basin for memories.','Ash Rose|Its petals remember heat.','Glass Hammer|The tool that broke no bones.','Ember Veil|A thousand sparks caught in silk.','Cinder Crown|The circle that made a kiln a king.'],
 jobs:[
 ['Slag Orchard','MKTA','Molten fruit drips off the iron trees. Take the harvest before the vents open.'],
 ['Furnace Row','THEA','The old casting line will carry people as readily as steel. Shut down its guns.'],
 ['Storm of Embers','HRCA','Every tower is blowing sparks toward camp. Draw the fire away from the tents.'],
 ['The False Smith','EKRA','Someone wearing my face is issuing orders. Protect the witnesses on the ridge.'],
 ['Bellows Below','CMEA','The lower furnaces are drawing breath. Divert their ore to our rescue train.'],
 ['The Last Mold','RTKB','The Tyrant’s chest is a door into the kiln. Cool the roads, then break the hinges.']]
},
{
 name:'Tidemark Bastions',faction:'The Salt Fleet',boss:'Admiral Brine',element:0,
 ground:'#729b8e',path:'#d7c097',edge:'#294f65',water:'#198dac',sky:'#98d4dc',leaf:'#487958',fog:'Rain',
 hazard:'Tidal surge',power:'Drives your vanguard back',color:'#52e5ef',
 line:'The cable runs under the ocean. On a drowned pier a familiar hand has written, “Find the first tree.”',
 end:'Brine sinks, taking the last chart with him. A seed from his compass points to land.',
 relics:['Blue Anchor|Small enough to stop a dream.','Storm Bottle|A storm with no place to go.','Salt Map|The coastline shifts at night.','Copper Gull|A scout with no master.','Tide Seed|It floats against the current.'],
 jobs:[
 ['Low Water','REMA','The tide has uncovered the rail bed. Rescue the survey crew while the sleepers hold.'],
 ['Torn Sails','KTCA','Three ironclads are stranded in the mud. Disable their deck guns.'],
 ['The Chain Ferry','EHRA','The ferries share a chain with the fleet. Run the carriers beside it.'],
 ['Glass Harbor','MCEA','A lens under the harbor sees to the bottom of the sea. Bring the frame ashore.'],
 ['Breaker Wall','TCKA','The sea wall protects a dry dock for walking ships. Crack it and let the tide inside.'],
 ['The Iron Keel','HREB','The Admiral has planted his hull on the road. Take a stand above the high-water mark.']]
},
{
 name:'Verdant Engines',faction:'The Rootbound',boss:'Orchard Colossus',element:4,
 ground:'#629351',path:'#a5ac72',edge:'#214847',water:'#239580',sky:'#9fcf91',leaf:'#277a49',fog:'Petals',
 hazard:'Binding roots',power:'Sprouts iron saplings',color:'#aff085',
 line:'Before the first smith, a tree grew gears instead of fruit. Edda left a message in the rings.',
 end:'The rings read “I made the bell to wake them. The Crown makes them march.” The oldest roots lead down.',
 relics:['First Leaf|One side is green, the other brass.','Sap Clock|Measures seasons instead of hours.','Bronze Acorn|A little engine inside a shell.','Pruning Hook|The orchard still flinches.','Tree Ring|A year that Edda lived twice.'],
 jobs:[
 ['Walking Vines','CHTA','The ground is moving under the quarry. Keep the roots from closing the approach.'],
 ['The Green Teeth','KMEA','Wild gears feed on the metal in our boots. Hunt the swarm and recover the lost stock.'],
 ['Fruit of Brass','MEHA','An unripe engine is a delicate cargo. Take one intact to the grove.'],
 ['Fallen Trunk','TRCA','The road passes through a hollow tree lined with guns. Break their housings.'],
 ['A Seed Remembers','ERKA','The oldest seed is speaking in Edda’s voice. Carry it to the place of planting.'],
 ['The First Tree','CTEB','The orchard has given its giant a second life. Break the iron bark without hurting the wood.']]
},
{
 name:'Hollow Prism',faction:'The Reflections',boss:'The Mirror Twin',element:2,
 ground:'#725d99',path:'#b99eda',edge:'#302449',water:'#6955c7',sky:'#bb8fed',leaf:'#9661d3',fog:'Sparks',
 hazard:'Shard rain',power:'Copies your chosen pattern',color:'#e0b1ff',
 line:'The mine is a hall of unfinished futures. In one of them I walk at the head of the Crown’s army.',
 end:'The glass breaks into ten thousand windows. Through all of them we see the same door in the sky.',
 relics:['Bent Mirror|In it I still have a sister at home.','Split Beam|Seven colors become two.','Lens of Night|The stars are visible at noon.','Hollow Eye|Nothing looks back.','Twin Shard|The other half vanishes when held.'],
 jobs:[
 ['Bright Descent','HECA','A thousand false roads shine under the lifts. Mark the real one with footprints.'],
 ['Glass Doubles','KTRA','Our reflections are running ahead to warn the garrison. Stop the messengers.'],
 ['Seam of Light','MRKA','There is a vein of trapped daylight down here. Draw it up before the mirrors turn.'],
 ['The Crooked Beam','RTEA','The signal bends around a stone pillar. Open a route for the prism bearers.'],
 ['Second Sunrise','ECMA','We need a lens wide enough to light the vault. Keep the carts on the silver rails.'],
 ['My Own Shadow','MKRB','The thing behind the glass raises its hammer when I do. Change the pattern.']]
},
{
 name:'The Sky Loom',faction:'Cloud Wardens',boss:'The Hoursmith',element:1,
 ground:'#aeada6',path:'#ead6aa',edge:'#56577b',water:'#8db7d3',sky:'#ffd998',leaf:'#dd8f49',fog:'Snow',
 hazard:'Thunderstroke',power:'Accelerates enemy attacks',color:'#ffe38c',
 line:'The bell is hanging upside down from the clouds. Edda waits inside its shadow, holding a severed wire.',
 end:'“You can break it,” Edda says. “But you must give them something else to listen to.” I give her my hammer.',
 relics:['Cloud Thread|Spun on a wheel of wind.','Broken Wing|The first attempt at flight.','Golden Shuttle|A stitch between mountains.','Minute Hand|Stopped one minute before the war.','Tenth Tooth|A single gear can set a city free.'],
 jobs:[
 ['Skyward','ETHA','There is barely room for two carts on the lift. Silence the watchers at the upper doors.'],
 ['Hour Hands','RKCA','The minute hand sweeps the southern path. Keep the signal fires alight.'],
 ['A Bridge of Air','CMTA','The bridge exists only while the stones are singing. Feed the hanging mines.'],
 ['Shuttle Run','KEHA','The Wardens are cutting the sky cables. Clear the loom for the repair crew.'],
 ['One Wire Left','TERA','A lone smith is waving from the far tower. Take down the guns between us.'],
 ['The Stolen Hour','CRKB','The Hoursmith steals the space between strokes. His sentinels move like lightning.']]
},
{
 name:'Crown of Night',faction:'The Hollow King',boss:'Sovereign Zero',element:3,
 ground:'#65444c',path:'#b18278',edge:'#201e36',water:'#e82f24',sky:'#bc4a47',leaf:'#913440',fog:'Ash',
 hazard:'Crown fire',power:'Calls down the red eclipse',color:'#ff796c',
 line:'One tower remains. At its summit sits the first golem that ever obeyed. Nobody ever told it to stop.',
 end:'Edda strikes the anvil once. Ten seconds pass. Then, one by one, the golems put down their weapons. The first sound of peace is a hammer building a bridge.',
 relics:['Eclipse Coin|Two faces, neither a king.','Red Thread|Still tied to the workshop door.','The Last Order|A blank sheet sealed in wax.','Open Shackle|Opened from within.','Small Hammer|For whatever we choose to make next.'],
 jobs:[
 ['Sunless Gate','TKMA','The eclipse is eating the daylight. Take the outer gates and salvage the watch fires.'],
 ['The Hollow Host','KCRA','Old enemies wear the same empty mask. Break the lines before they close around us.'],
 ['The Last Carriers','ERHA','These carts carry a new rhythm in iron. Escort them to the foot of the tower.'],
 ['Ten Thousand Hearts','MHTA','The cores from Rimevault are stacked in the walls. Take the heat out of the prison.'],
 ['Strike the Bell','RECA','Edda needs a path to the great anvil. Keep the signal bright for one last crossing.'],
 ['A Will of Stone','TKCB','The King can reach every road from his throne. Hold the furnace. End the last command.']]
}
];
