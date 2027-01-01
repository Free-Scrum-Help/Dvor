from pathlib import Path
import json
# age, area, venue, title, premise, objective, two decisions
main="""10 00 The rope|Two older boys charge a toll at the arch. Mum leaves for work in eleven minutes.|Find the caretaker’s spare bell|Ring for the neighbours|Take the long route
10 01 A window opens|Anya has seen everything from upstairs, and she’s writing it all down.|Count who pays|Help Anya with her list|Keep out of it
10 03 Chalk line|The boys have moved the goalposts to keep the little ones off the pitch.|Get three goals past Pasha|The pitch is for everybody|Our block plays first
10 04 Exact change|Kirill takes the money somewhere every day at five. Find out where.|Follow Kirill|Leave the ruble where he’ll find it|Keep the ruble
10 02 Bent wheel|Somebody’s wrecked Misha’s scooter, and he won’t say who.|Mend the wheel|Tell him it’s all right|Ask why he gave your name
10 00 Three knocks|You need a signal for anybody stuck outside.|Teach three knocks|Teach the whole stairwell|Keep it between the three of you
10 05 A blank form|Viktor can’t go to the police with what he thinks. He needs somebody who saw it.|Write down what you saw|Sign your name|Leave your name off
10 01 An empty chair|Nobody’s at the arch tonight, and they’ve left their chair behind.|Find out where Kirill is|Give Kirill two rubles|Tell him to use one of ours
10 03 Two captains|Everybody walks through at once. They can’t stop you all.|Get everybody to the arch|Misha goes first|You go first
10 00 Eleven minutes|The door of the white car’s open. Mum leaves for work in eleven minutes.|Tell Mum|Take the ruble|Don’t take the ruble
11 13 Away fixture|There’s a bus waiting for the team, and nobody knows who paid for it.|Play Ranitsa away|Ask round the block first|Just get on the bus
11 14 Tin of buttons|Eleven players, and no two shirts the same. Grandma’s got a tin of buttons.|Find eleven the same|Sew on the buttons|Wear the shirts
11 12 The keeper|Pasha’s had enough of holding ropes. He wants to go in goal.|Mend his gloves and try him out|You’re in the team|Won’t Gleb mind?
11 11 Half time|Three sandwiches and six players. Somebody says he’s already eaten.|Share out the food|Give him your half|Tell everybody to share
11 10 A name for us|The team needs a badge. Misha’s got a pen.|Draw the arch and show Mum|Put every name inside|Just the arch
11 15 Rain permit|There’s a light on in the sports hall, and it’s been locked since six.|Get in, get close and listen|Tell them what you heard|Say it was nothing
11 03 Return leg|Kirill wants a place in the team.|Play Ranitsa at home|Let him play|He can look after the coats
11 02 Net result|Somebody’s cut the net just before the final.|Find out who did it|I believe you|Stay away from the team
11 04 First collection|Every family put something in the jar for the trip. Now it’s empty.|Work out who’s lying|Tell her it was Pasha|Say you don’t know
11 13 Extra time|It’s one all in the final, and Gleb would like a word.|Next goal wins|Win it|Let them have it
13 24 Three stops for dill|Grandma’s opened a kiosk on Mira Street. You’ve got five neighbours’ lists, and it’s already five past eight.|Fetch five things, and sort the bags|Ask if it’s Gleb|Leave it
13 21 The blue bags|The dill’s in a blue bag on Nina’s stall. So is something else.|Find the dill, then count the blue bags|Ask whose it is|Put it back and say nothing
13 22 Broken axle|The trolley’s old, it’s nearly twelve, and there’s one bag too many on it.|Mend the wheel and get the bag back|Give him the bag|Say it was your fault
13 25 Missing half|There’s a girl by the kiosk with her arms folded. She’s been counting.|Match up the torn tickets|Ask her to tell you|Say you don’t want to know
13 20 Upstairs|There’s an old man on the fifth floor, and there isn’t a lift.|Take him his shopping, and wind his clock|Ask to borrow the photograph|Leave it where it is
13 23 Busy Saturday|The whole town wants cucumbers, and somebody wants a blue bag.|Serve six customers|Laugh|Keep a straight face
13 24 Frost on glass|Somebody’s been at the kiosk in the night.|Sweep up, and ask everybody to stand together|Go and find her|Keep her place
13 21 Tea money|Your first wages. Misha and Anya have noticed.|Count out twelve rubles|Buy everybody a pasty|Save it for a bigger trolley
13 25 The promise book|More orders than you can carry, and it’s nearly dark.|Take them all round before dark|Promise everybody|Promise three
13 00 Smoke on Mira Street|You can see it from the corner. The kiosk’s on fire, and Grandma was locking up.|Get her out|Say it was Kirill|Say you didn’t see anybody
15 32 The missing tooth|Your first day at the works. Somebody you know is at the next bench, and you can’t stop looking at his hands.|File a new tooth for a gear wheel|Ask about his hands|Leave it
15 32 Boxes by weight|The van’s full, and there are still six boxes on the floor.|Get them all into the van|Tell the men|Keep quiet
15 32 Night shift|Two hundred people come off shift at six in the morning, and there’s nowhere open.|Sell them breakfast|Leave the bag empty|Put something in it
15 32 The apprenticeship|There’s one place, and two of you want it.|Weld the seam|Ask for the place|Say it should be Kirill’s
15 01 Paper trail|Viktor’s never thrown away a repair slip. There are six he’d like you to look at.|Put the slips in order|Take one home|Leave it with Viktor
15 32 A coat on a hook|Kirill’s only got one coat, and you’ve seen it before.|Find out what happened at the kiosk|Say sorry|Say thank you
15 32 Cold hands|Somebody’s cut the heating off, and it’s four degrees in the workshop.|Light the old boiler|Nobody pays|Pay him, and buy some time
15 01 Route number seven|The parts have to be on the first bus, and there’s a car waiting outside the works.|Get to the bus stop without being seen|Send the parts|Wait for Kirill
15 32 A red stamp|Forty orders, one stamp, and one of them isn’t yours.|Find the one that’s been copied|Give Lera a key|Keep the only key
15 04 No more tolls|Kirill’s in the garage, and you’ve been told to come on your own.|Get Kirill out|Give Gleb his ruble back|Keep it
17 24 Borrowed ice|The team’s lost its hour at the Ice Arena, and there’s a game in three weeks.|Clear the snow off the ice|Take half of it, every day|Take all of it, on Saturdays
17 24 Second-hand skates|Viktor’s turned up with a box. It’s been in his cupboard since the old rink shut.|Find a pair that fits everybody|Ring the number|Don’t ring it
17 24 One loose rivet|Something’s rattling, and the game starts in twenty minutes.|Find the loose ones, and knock them in|Show the coach|Mend them, and play
17 24 The sponsor|He’ll replace everything, and it won’t cost you a thing. He’d only like a photograph.|Stand next to him|Smile|Look away
17 24 After nine|The little ones finish at nine now, and it’s dark. One of them hasn’t come home.|Find Vanya|Walk them home|Tell them to stay together
17 01 Sunday supper|It’s the first Sunday without Grandma. Somebody’s got to make the soup.|Work out her recipe|Ask for the key now|Ask when you can have it
17 24 The reserve list|There’s one place left, and a man from Minsk in the third row.|Play Vitebsk|Pick Misha|Pick the new boy
17 05 Shift supper|Seventy-three suppers, and one of them’s for an office on Lenin Street.|Lay two places|Turn the napkin over|Leave it where it is
17 01 In writing|Lera wants it in writing, before anybody goes anywhere.|Read it, and sign it|Your name goes first|Alphabetical order
17 01 The last schoolbag|The exams are over, the train’s at six, and Mum’s got a key in her hand.|Open the tin|Ask where he is|Ask who knew
19 55 Left luggage|A counter at Orsha Central is vacant. An overnight courier wants it all.|Measure the counter|Reserve a local shelf|Lease every shelf
19 54 Brown paper|A parcel tears in the queue. Its owner needs a replacement today.|Wrap the parcel|Cover the loss|Offer store credit
19 51 The queue|Commuters have seven minutes between connections.|Time the collection line|Open a help desk|Install an express lane
19 52 A second bell|The counter bell is inaudible from the stockroom.|Repair the relay|Add a visual alert|Move staff to the front
19 50 No fixed address|A travelling musician cannot receive mail at home.|Check the spare pigeonholes|Create a hold service|Require a subscription
19 53 Founders’ night|Nobody agrees who owns the original ticket design.|Find the first carbon copy|Credit Lera|Register the company mark
19 55 Last train|A delayed arrival means another hour of wages.|Check the departure board|Pay the extra hour|Redirect to morning pickup
19 24 Supplier terms|Your first supplier wants money before the weekend rush.|Reconcile the invoice|Agree staged payments|Demand a bulk discount
19 21 A name over the door|The first permanent sign has room for only two words.|Approve the lettering|Use the courtyard name|Use your surname
19 55 Closing balance|The first profitable month leaves a difficult choice.|Close the cash drawer|Issue staff bonuses|Fund a new branch
22 65 Twelve keys|A landlord wants one key for every collection point.|Label the key rack|Give leads their own keys|Centralise access
22 64 Wrong floor|Packages keep returning from identical tower entrances.|Match the block numbers|Add photo-free route notes|Restrict delivery zones
22 61 Lunch rush|The new counter fills with pastry orders at noon.|Arrange a pickup shelf|Share space with the baker|Charge a listing fee
22 62 Cold chain|A refrigerated box loses its seal on the first trial.|Test the replacement seal|Publish the test results|Rerun the trial privately
22 63 Day release|Dasha requests paid training for new supervisors.|Prepare the course list|Fund every place|Select the top three
22 60 The spare room|Mum is still storing old paperwork in her flat.|Sort the archive|Rent proper storage|Digitise it yourself
22 75 Across town|A rival offers overflow capacity during a renovation.|Read the draft agreement|Exchange capacity|Buy a priority slot
22 74 Rain check|Water gets into a collection locker during a storm.|Inspect the damaged stock|Replace every order|Ask suppliers to share costs
22 72 Spare parts|Kirill can repair the old lockers locally.|Check the prototype hinge|Back his workshop|Order standard units
22 65 The twelfth door|All twelve branches open. One has no step-free entrance.|Review the access plan|Delay the ceremony|Move opening day elsewhere
25 75 Pink slips|A rival chain is closing. Its workers know every customer.|Read the handover notes|Buy the chain with staff|Buy the equipment
25 74 Shelf life|A former competitor has three weeks of unusable packaging.|Inspect the old labels|Pay for relabelling|Recycle the lot
25 73 Ten interviews|Two shops now share one manager’s position.|Compare the shift rosters|Create a job share|Choose one manager
25 71 The quiet table|A supplier offers private terms over lunch.|Review the price list|Invite both teams|Negotiate alone
25 72 Out of service|A row of lockers fails on payday.|Trace the faulty board|Open a staffed desk|Offer next-day refunds
25 70 The old address|Anya receives a rent increase near the new depot.|Check the lease map|Offer relocation support|Renegotiate the depot
25 85 South bank|A small warehouse by the park becomes available.|Review the site plan|Keep the public path|Maximise storage
25 84 Bottleneck|The new warehouse cannot take two arrivals at once.|Arrange the unloading slots|Reserve time for small shops|Sell priority windows
25 81 Early breakfast|Night workers have no place to eat after closing.|Test a breakfast shift|Subsidise meals|Lease to a franchise
25 75 One company|The original brand is about to disappear in the merger.|Check the new stationery|Keep both names|Launch one identity
29 83 Phones off|The founders meet by the Dnieper to discuss outside money.|Collect the voting cards|Give founders a veto|Keep the casting vote
29 85 A seat at the table|A fund will pay for refrigeration across Orsha.|Evaluate the term sheet|Choose patient capital|Take the largest cheque
29 82 The first thaw|A sensor fails during the first warm weekend.|Review the temperature log|Recall the affected batch|Hold orders for inspection
29 84 Independent stock|Small vendors want access to the new cold stores.|Calculate free capacity|Offer shared storage|Set a minimum volume
29 81 The witness|Lera still has the founding pledge from school.|Read the kitchen copy|Honour its spirit|Follow the signed terms
29 80 A familiar key|Viktor retires. The old recreation room may close.|Check the repair estimate|Fund a community lease|Move the club indoors elsewhere
31 95 Distribution rights|Three suppliers want a single citywide agreement.|Compare their coverage|Keep a second supplier|Sign the sole contract
31 94 The last independent|One family shop refuses the new ordering system.|Test a paper order|Maintain a manual desk|Offer a transition grant
31 92 A machine that lasts|Kirill presents a repairable locker with a ten-year plan.|Inspect the service hatch|Open the parts catalogue|License repairs
31 93 New money|A business club invites you to speak about the first trolley.|Prepare the exhibit|Bring the founders|Make it a solo speech
33 95 The empty seat|An independent retailer arrives without an invitation.|Set out board papers|Pull up your chair|Sign before the vote
33 91 A private view|A developer wants to combine your warehouses with its land bank.|Compare the valuations|Commission an independent review|Agree a fast deal
33 90 Above the city|Your new apartment looks down on a former collection point.|Unpack the old ticket jar|Invite the old team|Host the new investors
34 105 The holding company|Your new group now controls land, storage and retail distribution.|Examine the ownership chart|Separate the divisions|Consolidate control
34 104 The closed shutters|Three local counters are absent from the redevelopment plan.|Count the remaining stalls|Offer protected leases|Build a flagship store
35 101 Old friends|Anya brings a petition signed by people from your first block.|Read the signatures|Hear the residents|Meet the architect first
35 102 A scale model|A red line crosses the Cheryomushki courtyard where you grew up.|Align the model buildings|Keep pedestrian access|Approve a gate
36 05 Right of way|The final land purchase includes your childhood shortcut.|Inspect the boundary drawing|Guarantee public passage|Retain private control
36 03 One last game|Misha has painted two goals on the old wall. The builders arrive tomorrow.|Find the original football|Keep the pitch|Offer a replacement pitch
36 00 Eleven minutes again|A child waits at the arch. “Are you the one who decides who gets through?”|Take out your first ticket|Give residents the vote|Keep the final say"""
# Source and destination room types, title, request, payoff
side="""01 Two sugars|Take Grandma’s recipe to the cook|The tea now comes with her biscuits.
23 The silent whistle|Repair the coach’s whistle and return it|Practice starts on time again.
45 Counterfeit clouds|Compare two faded prints with the original|The old courtyard photo is restored.
30 A pair of mittens|Trace the initials on the lost mittens|A small pair of hands is warm again.
14 Sunday milk|Carry the café’s bottle count to the grocer|The milk order doubles for Sunday.
52 Button number six|Find the missing lift button in the parts tray|Viktor can finally reach his floor.
03 Stairwell league|Register the youngest block team|The draw includes a new side.
42 Paper stars|Bring reflective card to the cutting bench|Stars appear in the entrance window.
21 Spinning stool|Fit a washer under the café stool|The first customer spins twice.
35 Borrowed hall|Return the activity room key before closing|The caretaker waives the fee.
32 Torn laces|Bring the frayed boots to the repair bench|The substitutes get matching laces.
10 Soup for two|Take two portions to the twins upstairs|Their mother leaves a thank-you note.
54 Bib numbers|Collect a misprinted team order|Number eight becomes eighteen.
03 A quiet corner|Set up a homework table after training|The little ones stay for maths.
24 Wheel reflectors|Exchange four dull reflectors for bright ones|The evening ride is back on.
41 Cocoa league|Bring a box of cocoa to the tournament café|Both sides stay after the match.
15 Last bus home|Post the revised departure list|The juniors stop missing their ride.
02 Warped board|Straighten a chessboard left by the radiator|The courtyard championship resumes.
53 A spare hour|Allocate an unused room to the choir|Their first rehearsal is standing room only.
40 Birthday surprise|Deliver a wrapped goalkeeper jersey|Pasha insists on wearing it to dinner.
41 Apricot season|Take a sample crate to the baker|Apricot pies sell out by noon.
25 Scales of justice|Verify a repaired scale against a test weight|The old vendor gets her pitch back.
04 Five potatoes|Collect the smallest possible order|Grandma has exactly enough for supper.
13 Half a loaf|Deliver the unsold bread to rehearsal|The choir shares a late snack.
52 Rubber stamp|Cut a new handle for a market stamp|The clerk’s ink-stained fingers are saved.
30 Bag of buttons|Return the sewing circle’s mixed bag|Three uniforms are patched overnight.
14 The pickle test|Identify the correct jar for the chef|The lunch special survives.
45 Handwritten labels|File the names of the stallholders|The directory finally has every name.
21 Copper kettle|Bring a polished kettle back to the tea counter|Lera puts it in the window.
03 Recipe swap|Pin a family dumpling recipe to the board|Two neighbours start a cooking club.
20 Grandad’s radio|Return a newly tuned radio|A familiar voice fills the kitchen.
42 Loose screws|Sort the fasteners for Kirill’s order|The workbench gets its drawers back.
31 Lunch pails|Send the night crew’s meal count|No one goes hungry after midnight.
05 Factory album|Scan an old workshop photograph|The archive identifies a retired foreman.
24 Painted handles|Find the exact shade of factory green|The trolley looks new again.
53 A teacher returns|Book a room for a retired machinist|His first class fills in an hour.
12 Tea trolley|Fix the squeak on the tea cart|The morning shift can hear the bell.
40 Worn out soles|Return a pair of resoled boots|A neighbour can walk to work again.
35 First certificate|Deliver the apprentices’ attendance sheet|Two trainees qualify together.
01 Cinnamon buns|Take a family order to the bakery|The scent follows you down the stairs.
32 Blade guard|Cut a replacement skate guard|The spare skates are ready for a trial.
54 Five scarves|Collect the supporters’ missing scarves|A whole row turns blue.
10 A flask of broth|Deliver broth to a coach with a cold|He sends back a diagram of a new move.
23 Rink clock|Reset the training clock before practice|The session lasts a full hour.
41 Lemon slices|Carry sliced lemons to the tea stand|The parents stay for the final period.
05 Bench request|Submit a request for a resting place|The walking group adopts the bench.
13 Winter raffle|Take the winning ticket to the club|A first-time skater wins a lesson.
24 A dozen pucks|Count the replacement practice pucks|The juniors stop sharing one puck.
30 The red hat|Return a handmade hat from lost property|A proud aunt recognises her stitches.
52 Floodlight|Bring the spare lamp to the electrician|The practice court lights up again.
51 Platform tea|Deliver a group tea order before departure|A whole carriage gets hot drinks.
40 Left behind|Return a suitcase marked with a yellow ribbon|The owner finds her wedding shoes.
25 A stuck locker|Register the repaired locker as available|The queue moves for the first time today.
14 Newspapers|Collect the late edition for the café|The crossword regulars settle in.
03 One more rehearsal|Take a violin case to the waiting ensemble|The conductor raises her baton.
32 Bent stand|Straighten a folding music stand|The sheet music stays put.
45 Postmark|Find a date stamp for a collector|A ten-year collection is complete.
21 Soup ladle|Bring back the repaired serving spoon|The lunch line opens again.
50 Window seat|Take a printed itinerary to a nervous traveller|She sees her seat is by the window.
04 An empty envelope|Choose a card for a returning relative|The family signs it on the doorstep.
42 Stair climber|Test a trolley with three-wheel hubs|A heavy parcel reaches the fifth floor.
03 After school|Set aside a table for the chess group|A shy child makes the first move.
15 Cake order|Confirm the community anniversary booking|The hall is booked for Saturday.
24 Lost label|Find waterproof labels for the lockers|Rain no longer washes off the numbers.
31 Off the pitch|Bring the winning team’s meal slips|The goalkeeper gets the last pancake.
50 A second copy|Deliver a duplicate tenancy record|A family finishes unpacking.
12 Mixer trouble|Repair the dough mixer’s drive belt|The baker makes the morning batch.
45 Steps and ramps|Submit measurements for a portable ramp|A customer enters without help.
20 Curtain rail|Deliver a shortened rail to the new flat|Privacy at last.
34 Board games|Trade duplicate game pieces for missing ones|The club can play a full round.
54 Lost in transit|Check the stock number of a returned parcel|The right counter receives it.
21 Reusable cups|Take a prototype cup rack to the barista|A shelf of disposable cups vanishes.
03 Language night|Bring a Belarusian word game to the club|The first round lasts an hour.
42 Little wheels|Fit two spare wheels to a shopping basket|The oldest customer gives it a spin.
15 Neighbourhood map|Submit corrections to a printed directory|The missing entrance appears on the map.
30 A knitted blanket|Deliver the club’s winter donation|The recipient asks to join next year.
24 Tool exchange|Trade the duplicate wrench for a clamp|Kirill finishes the jig.
51 Midnight coffee|Take the security team’s drinks order|The night crew gets a break.
13 Open microphone|Deliver a list of first-time performers|A poet finally takes the stage.
05 A safe shelf|Register a collection point for large books|A reader gets her atlas.
31 Park breakfast|Bring the walking group’s breakfast order|Everyone eats before the rain.
04 Seed packets|Collect native flower seeds for a balcony|The first planter is ready.
52 Birdhouse|Cut the pieces for a nesting box|A class assembles it together.
23 Bench slats|Deliver sanded timber to the volunteers|A footpath gains somewhere to rest.
41 Mint leaves|Take fresh mint to the café|A new summer drink appears.
15 Photograph credit|Register the photographer’s name|The exhibition label is corrected.
30 Picnic basket|Bring a forgotten basket back to its owner|The family finds the missing spoons.
24 Twine and stakes|Collect supplies for the garden class|Every seedling has support.
53 Quiet morning|Reserve an early hour for the reading group|The room fills before sunrise.
12 A leaky flask|Replace a cracked rubber stopper|The picnic bag stays dry.
45 Fair terms|Submit a small retailer’s counterproposal|The supplier agrees to a meeting.
31 Founders’ toast|Take a list of former staff to the caterer|Nobody is left off the invitation.
02 Old brass|Restore the first trolley’s nameplate|The original lettering shines again.
54 Open shelves|Deliver a trial order for independent stock|A family brand gets its first shelf.
13 The young speaker|Bring a nervous apprentice’s notes to the lectern|The audience lets him finish.
20 Ticket frame|Return a framed paper ticket|A new picture hangs above the kitchen table.
35 Shared passage|File a residents’ walking route|The path appears on the planning drawing.
41 Ten empty cups|Supply a meeting with reusable cups|The traders agree to meet again.
52 Brass key|Cut a ceremonial key for the original club|The founders recognise its shape.
03 Full circle|Take a scuffed football to the youngest team|A child calls out your old nickname."""
def venue(code):return int(code[:-1])*6+int(code[-1])
chap=[]
for i,row in enumerate(main.splitlines()):
 age,v,row=row.split(' ',2);title,brief,task,a,b=row.split('|')
 chap.append(dict(id=f'C{i+1:03}',age=int(age),v=venue(v),title=title,brief=brief,task=task,choices=[a,b]))
extra=[]
for i,row in enumerate(side.splitlines()):
 code,row=row.split(' ',1);title,task,result=row.split('|');area=i//10 if i<95 else 10
 extra.append(dict(id=f'S{i+1:03}',start=area*6+int(code[0]),v=area*6+int(code[1]),title=title,task=task,result=result))
assert len(chap)==len(extra)==100
assert len(set(r['title'] for r in chap+extra))==200
Path('assets/story.json').write_text(json.dumps(dict(chap=chap,extra=extra),ensure_ascii=False,indent=1))
clues=Path('assets/clues.txt').read_text().strip().splitlines()
assert len(clues)==100
for q,clue in zip(chap,clues):
 prompt,right,b,c=clue.split('|')
 q['puzzle']=dict(prompt=prompt,answer=right,options=[right,b,c])
Path('assets/story.json').write_text(json.dumps(dict(chap=chap,extra=extra),ensure_ascii=False,indent=1))

sideclues=Path('assets/side-clues.txt').read_text().strip().splitlines()
assert len(sideclues)==100, len(sideclues)
for q,clue in zip(extra,sideclues):
 prompt,right,b,c=clue.split('|')
 q['puzzle']=dict(prompt=prompt,answer=right,options=[right,b,c])
Path('assets/story.json').write_text(json.dumps(dict(chap=chap,extra=extra),ensure_ascii=False,indent=1))
