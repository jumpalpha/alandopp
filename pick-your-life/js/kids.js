/* Pick Your Life: child (6-12) and teen (13-18) content. */
(function () {
  var P = PYL, h = P.h, E = h.E, chance = h.chance, money = h.money;
  var card = function (id, t, d, o, x) { var c = { id: id, t: t, d: d, o: o }; if (x) for (var k in x) c[k] = x[k]; return c; };

  /* ================= CHILD ================= */
  var kc = P.reg([
    card("k_bed", "Lights out", "It's 8:30 on a school night. Your favorite show just started a new episode.", [
      { l: "Go to bed on time", e: { health: 4, smarts: 2, happy: -1 }, f: { sleeper: 1 }, r: "You grumble, then you're asleep in four minutes. Tomorrow you actually remember what the teacher said.", why: "sleep" },
      { l: "Beg for one more episode", e: { happy: 2, health: -3, smarts: -2 }, r: "One turns into three. At school the next day your head feels like wet sand." },
      { l: "Read under the covers", e: { smarts: 3, happy: 1, health: -1 }, f: { reader: 1 }, r: "You fall asleep with the flashlight on and a book on your face.", why: "reading" }]),
    card("k_read", "Library day", "Your class visits the library. You can check out as many books as you can carry.", [
      { l: "Take a stack and read every night", e: { smarts: 5, happy: 1 }, f: { reader: 1 }, r: "Twenty minutes a night. By spring you're reading chapter books meant for older kids.", why: "reading" },
      { l: "Take one book, mostly play on the tablet", e: { happy: 2, smarts: 1 }, r: "The book is fine. The tablet is more fun. You finish the book the day it's due." },
      { l: "Skip the books", e: { happy: 2, smarts: -1, health: -1 }, r: "More game time. Reading out loud in class gets a little scarier.", why: "screens" }]),
    card("k_join", "Sign-up sheets", "Flyers come home in your backpack. Your parents say you can pick one thing.", [
      { l: "Join the soccer team", e: { health: 5, bonds: 3, happy: 1 }, f: { active: 1 }, r: "You're not the fastest, but you never stop running. You know every kid on the team by name.", why: "active" },
      { l: "Take music lessons", e: { smarts: 1, happy: 3 }, f: { music: 1 }, r: "It sounds awful for three months. Then one day it sounds like a song.", why: "music" },
      { l: "Join a scout troop or club", e: { bonds: 4, smarts: 1, happy: 1 }, r: "You learn to tie knots, start a fire, and sit through a meeting." },
      { l: "Nothing. Keep afternoons free", e: { happy: 2 }, r: "More time for forts and bikes and being bored, which is its own kind of practice." }]),
    card("k_newkid", "The new kid", "A new kid started Monday. At lunch they're sitting alone, picking at a sandwich.", [
      { l: "Invite them to your table", e: { bonds: 5, happy: 2 }, f: { kind: 1 }, r: "It's awkward for about a minute. Turns out they know every fact about sharks. You have a new friend.", why: "bullying" },
      { l: "Stay with your friends", e: { bonds: 1 }, r: "Lunch is normal. You look over once or twice." },
      { l: "Laugh when someone makes fun of them", e: { bonds: -3, happy: -2 }, r: "Everybody laughs. Your stomach feels weird the rest of the day.", why: "bullying" }]),
    card("k_allow", "Ten dollars a week", "Your parents start an allowance: $10 every Saturday. There's a bike you want that costs $180.", [
      { l: "Save half every week", e: { cash: 260, happy: 1 }, f: { saver: 1 }, r: "It takes forever. In the fall you ride home on a bike you paid for yourself.", why: "selfcontrol" },
      { l: "Spend it the day you get it", e: { happy: 3, health: -1 }, f: { spender: 1 }, r: "Candy, game coins, a slime kit. Great Saturdays. Broke Sundays." },
      { l: "Three jars: spend, save, share", e: { cash: 170, bonds: 2, happy: 2 }, f: { saver: 1, giver: 1 }, r: "You label the jars with tape. The share jar buys food for the animal shelter, and they let you pet the dogs." }]),
    card("k_window", "The window", "Your ball sails over the fence and through the neighbor's window. Nobody saw it happen.", [
      { l: "Knock on the door and tell the truth", e: { cash: -40, bonds: 4, happy: 1 }, f: { honest: 1 }, r: "Your hands shake. The neighbor is quiet, then says thank you for telling me. You pay $40 toward the glass and mow their lawn twice." },
      { l: "Run", e: { happy: -3 }, r: function (S) { if (chance(.5)) { E(S, { bonds: -5 }); return "The neighbor has a doorbell camera. Your parents get a text. You're grounded for the running, not the window."; } return "Nobody ever finds out. You cross the street when you walk past that house."; } },
      { l: "Say your little cousin did it", e: { bonds: -5, happy: -2 }, r: "It works for one day. Then your cousin cries, and the story falls apart at the dinner table." }]),
    card("k_phone", "Everybody has one", "Half your class has a phone now. You bring it up at dinner.", [
      { l: "Ask for one with rules", e: { bonds: 2, happy: 2 }, r: "You get a basic phone that charges in the kitchen at night. You roll your eyes. You also sleep." },
      { l: "Wait another year", e: { bonds: 3, health: 1, happy: -1 }, r: "You miss a few group chats. You don't miss any actual hangouts." },
      { l: "Get one and scroll past midnight", e: { happy: 2, health: -4, smarts: -3 }, r: "Videos until 1 a.m. under the blanket. Your grades slide a little, and mornings are brutal.", why: "screens" }])
  ], "Checkpoint");

  var kw = P.reg([
    card("kw_snack", "After-school snack", "You're starving and nobody's watching the pantry.", [
      { l: "Apple and peanut butter", e: { health: 2 }, r: "It holds you until dinner." },
      { l: "Chips and a soda", e: { happy: 1, health: -2 }, r: "Delicious for ten minutes. Then you crash on the couch.", why: "breakfast" },
      { l: "Skip it and go play", e: { happy: 1 }, r: "You forget you were hungry until dinner." }]),
    card("kw_chores", "The dishwasher", "It's your week to empty the dishwasher.", [
      { l: "Do it before anyone asks", e: { bonds: 2, cash: 5 }, r: "Your mom does a double take. You get your $5 and a hug.", why: "chores" },
      { l: "Do it after the third reminder", e: { cash: 5, bonds: -1 }, r: "It gets done. Everyone is a little annoyed, including you." },
      { l: "Hide in your room", e: { happy: 1, bonds: -2 }, r: "Your sister does it and tells on you." }]),
    card("kw_sat", "Saturday morning", "No school. The whole day is yours.", [
      { l: "Ride bikes with friends", e: { health: 2, bonds: 2 }, r: "You come home with a scraped knee and a great story." },
      { l: "Video game marathon", e: { happy: 2, health: -1 }, r: "You beat the level. Your legs fall asleep." },
      { l: "Build or draw something", e: { smarts: 2, happy: 1 }, r: "A cardboard castle takes over the living room." }]),
    card("kw_spell", "Spelling test Friday", "Twenty words. One of them is \"necessary.\"", [
      { l: "Practice a little every night", e: { smarts: 3 }, r: "Nineteen out of twenty. You'll never forget how to spell necessary." },
      { l: "Cram on the bus", e: { smarts: 1 }, r: "Fourteen out of twenty. Good enough, mostly." },
      { l: "Wing it", e: { happy: 1, smarts: -1 }, r: "Nine out of twenty. The teacher writes \"See me.\"" }]),
    card("kw_sib", "That's mine", "Your brother took your markers without asking and left the caps off.", [
      { l: "Tell him how mad you are, with words", e: { bonds: 2 }, r: "He says sorry and gives you his good eraser. Peace treaty." },
      { l: "Yell and grab them back", e: { bonds: -2, happy: -1 }, r: "Now you're both in time-out." },
      { l: "Go get a grown-up", e: { bonds: 1 }, r: "It gets sorted out. He has to buy new markers from his allowance." }]),
    card("kw_store", "Five dollars", "You're at the store with $5 of your own money.", [
      { l: "Buy the toy by the register", e: { cash: -5, happy: 2 }, r: "It breaks in the car." },
      { l: "Keep it in your pocket", e: { smarts: 1 }, f: { saver: 1 }, r: "Walking out with your money still in your pocket feels strangely powerful." },
      { l: "Buy candy to share", e: { cash: -5, bonds: 2, happy: 1 }, r: "You're the most popular kid on the block for one afternoon." }]),
    card("kw_gma", "Grandma calls", "Grandma is on the phone and wants to hear about your week.", [
      { l: "Tell her everything", e: { bonds: 3, happy: 1 }, r: "You talk for twenty minutes. She laughs at the part about the frog.", why: "harvard" },
      { l: "Say \"good\" and hand the phone back", e: { bonds: -1 }, r: "Call time: eleven seconds." }]),
    card("kw_recess", "Rainy day recess", "Indoor recess. The room is loud.", [
      { l: "Play a game with someone new", e: { bonds: 2 }, f: { kind: 1 }, r: "You learn a card game you've never heard of." },
      { l: "Read in the corner", e: { smarts: 1, happy: 1 }, f: { reader: 1 }, r: "Three chapters. You barely hear the bell." },
      { l: "Stick with your usual group", e: { happy: 1 }, r: "Same friends, same jokes, still funny." }]),
    card("kw_math", "Stuck", "Fractions make no sense today. Everyone else seems to get it.", [
      { l: "Raise your hand and ask", e: { smarts: 3 }, r: "Three other kids had the same question. They look relieved you asked." },
      { l: "Copy your friend's answers", e: { smarts: -2 }, r: "The worksheet is done. The fractions still make no sense." },
      { l: "Keep trying on your own", e: { smarts: 1, happy: -1 }, r: "You get half of them. It's frustrating, and it's progress." }]),
    card("kw_dinner", "What's for dinner", "There's something green on your plate.", [
      { l: "Try three bites", e: { health: 2 }, r: "It's not terrible. You'd never say that out loud." },
      { l: "Eat only the mac and cheese", e: { happy: 1 }, r: "A classic." },
      { l: "Sneak dessert first", e: { happy: 1, health: -1 }, r: "Two cookies. No regrets until bedtime." }]),
    card("kw_dare", "The dare", "At the corner store a friend dares you to pocket a candy bar.", [
      { l: "\"No. Let's go ride bikes.\"", e: { bonds: 2 }, f: { honest: 1 }, r: "Your friend shrugs and follows you out. The dare is forgotten in a block.", why: "selfcontrol" },
      { l: "Do it", e: { happy: -2 }, r: function (S) { if (chance(.4)) { E(S, { bonds: -4 }); return "The owner sees you. He calls your dad, who makes you go back, pay, and apologize."; } return "You get away with it. The candy doesn't taste like much."; } },
      { l: "Just say no and leave", e: { bonds: 1 }, f: { honest: 1 }, r: "You walk home alone. It's fine." }]),
    card("kw_practice", "Practice", "You're supposed to practice a little every day.", [
      { l: "Fifteen minutes a day", e: { smarts: 1, health: 1, happy: 1 }, r: "Small and boring and it works. You can feel yourself getting better." },
      { l: "Only the night before", e: {}, r: "You get through it. Barely." },
      { l: "Complain until you can quit", e: { happy: 1, bonds: -1 }, r: "You win the argument. You're not sure what you won." }]),
    card("kw_friend", "A sad friend", "Your friend is quiet today. Their dog died over the weekend.", [
      { l: "Sit with them at recess", e: { bonds: 3 }, f: { kind: 1 }, r: "You don't say much. You didn't have to." },
      { l: "Try to make them laugh", e: { bonds: 2, happy: 1 }, r: "It takes a while. You finally get one small smile." },
      { l: "Give them space", e: { bonds: -1 }, r: "They notice you stayed away." }]),
    card("kw_game", "Family game night", "Everyone's setting up a board game. Your show is on.", [
      { l: "Join the game", e: { bonds: 3, happy: 1 }, r: "You lose badly and laugh so hard milk comes out your nose." },
      { l: "Watch your show", e: { happy: 1, bonds: -1 }, r: "You can hear them laughing in the other room." }]),
    card("kw_lost", "The lost book", "You can't find your library book anywhere. It's due tomorrow.", [
      { l: "Tell the librarian and pay", e: { cash: -8, bonds: 1 }, f: { honest: 1 }, r: "She thanks you for being honest. A week later the book turns up under your bed and you get your $8 back in spirit." },
      { l: "Say nothing and hope", e: { happy: -1 }, r: "A note comes home anyway." }]),
    card("kw_outside", "Sunny afternoon", "Homework's done. It's nice out.", [
      { l: "Go outside until dinner", e: { health: 2, happy: 2 }, f: { active: 1 }, r: "Tag, then a fort, then tag again. You sleep like a rock.", why: "active" },
      { l: "Tablet time", e: { happy: 1, health: -1 }, r: "Four hours vanish.", why: "screens" }])
  ], "This week");

  var ke = P.reg([
    card("ke_move", "Your best friend is moving", "Their family is moving three states away in June.", [
      { l: "Promise to write and call", e: { bonds: 2, happy: -2 }, r: "You trade addresses. The first letter comes in two weeks." },
      { l: "Start making new friends now", e: { bonds: 3, happy: -1 }, r: "It hurts. It also helps that you're not alone in September." }]),
    card("ke_sick", "The flu", "You wake up with a fever on the day of the field trip.", [
      { l: "Stay home and rest", e: { health: 2, happy: -2 }, r: "You miss the zoo. You're better in three days." },
      { l: "Pretend you're fine and go", e: { health: -4, happy: 1 }, r: "You see the giraffes. You also throw up on the bus and get four classmates sick." }]),
    card("ke_ribbon", "Science fair", "The science fair is in two weeks.", [
      { l: "Build a real experiment", e: { smarts: 4, happy: 2 }, r: "Your volcano has data. You win a ribbon and explain it to a judge without mumbling." },
      { l: "Throw something together the night before", e: { smarts: 1 }, r: "A poster about clouds. It is what it is." }]),
    card("ke_tight", "Money is tight", "You overhear your parents talking quietly about bills.", [
      { l: "Tell them you don't need a big birthday", e: { bonds: 4, happy: -1 }, r: "Your dad's eyes get shiny. You have cake at home, and it's a good birthday." },
      { l: "Ask if everything's okay", e: { bonds: 2 }, r: "They say it will be. They thank you for asking." },
      { l: "Pretend you didn't hear", e: {}, r: "Things are a little quiet for a few weeks." }], { when: function (S) { return S.tier !== "high"; } }),
    card("ke_pet", "A puppy", "Your family gets a dog. You promised to feed it every day.", [
      { l: "Feed and walk it every day", e: { health: 2, bonds: 2, happy: 3 }, r: "The dog sleeps on your feet now. You're its favorite." },
      { l: "Forget by week two", e: { happy: 2, bonds: -2 }, r: "Your mom takes over the feeding. She brings up your promise for years." }]),
    card("ke_bully", "Picked on", "An older kid has started shoving you in the hallway and calling you names.", [
      { l: "Tell a teacher or parent", e: { happy: 2, bonds: 2 }, r: "It's hard to say out loud. The adults step in, and the shoving stops.", why: "bullying" },
      { l: "Shove back", e: { happy: 1, bonds: -1 }, r: "You both end up in the principal's office. He leaves you alone after that, mostly." },
      { l: "Keep it secret", e: { happy: -5, health: -2 }, r: "You get stomachaches before school. It goes on for months.", why: "bullying" }]),
    card("ke_found", "Twenty dollars", "There's a $20 bill on the playground. Nobody's around.", [
      { l: "Turn it in at the office", e: { bonds: 2, happy: 1 }, f: { honest: 1 }, r: "A first-grader lost her field trip money. The principal says your name on the announcements." },
      { l: "Keep it", e: { cash: 20 }, r: "Twenty dollars richer. You hear a little kid crying by the swings." }]),
    card("ke_play", "The school play", "Auditions are Thursday. Your knees feel wobbly just thinking about it.", [
      { l: "Audition", e: { happy: 3, bonds: 2, smarts: 1 }, r: "You get the part of Tree Number Two. You are an excellent tree." },
      { l: "Help paint the sets", e: { bonds: 2, happy: 1 }, r: "The castle looks amazing. Your name is in the program." },
      { l: "Skip it", e: {}, r: "You watch from the audience and wonder." }])
  ], "Life happens");
  P.KID = { end: 12, cp: { 6: ["k_bed"], 7: ["k_read"], 8: ["k_join"], 9: ["k_newkid"], 10: ["k_allow"], 11: ["k_window"], 12: ["k_phone"] }, week: kw, ev: ke };

  /* ================= TEEN ================= */
  var hasCar = function (S) { return !!S.f.car; };
  P.reg([
    card("t_social", "Your first real phone", "It has every app. Your friends are already posting.", [
      { l: "Set a one-hour limit and charge it in the kitchen", e: { health: 3, smarts: 2, happy: -1 }, r: "You miss some inside jokes. You sleep eight hours and your mood is steadier than most of your friends'.", why: "social" },
      { l: "Use it like everyone else", e: { happy: 1, smarts: -2, health: -2 }, r: "About three and a half hours a day. Some of it is fun. A lot of it you can't remember.", why: "social" },
      { l: "Go all in on building a following", e: { happy: -1, bonds: -2, smarts: -3, health: -3 }, r: "Six hours a day. You check likes before your feet hit the floor. A post flops and it ruins your week.", why: "social" }]),
    card("t_crowd", "Two lunch tables", "Middle school sorts people fast. Where do you sit?", [
      { l: "With friends who like you as you are", e: { bonds: 4, happy: 2 }, r: "It's not the cool table. You laugh until your sides hurt." },
      { l: "At the popular table", e: { bonds: 1, happy: 1 }, f: { crowd: 1 }, r: "You're in. Staying in means laughing at jokes about people you used to like." },
      { l: "Float between groups", e: { bonds: 2, smarts: 1 }, r: "You know everybody a little. It's lonely some days and freeing on others." }]),
    card("t_sched", "Freshman schedule", "The counselor slides the form across the desk.", [
      { l: "Honors classes", e: { smarts: 6, happy: -2 }, f: { honors: 1 }, r: "The homework is real. So is the feeling when hard things start making sense.", why: "gpa" },
      { l: "Standard classes", e: { smarts: 3 }, r: "A solid load. You have time for a life." },
      { l: "The easiest schedule possible", e: { happy: 2 }, r: "Easy A's and long lunches. You're a little bored." }]),
    card("t_act", "Tryouts and sign-ups", "The activities fair fills the gym.", [
      { l: "Go out for a sport", e: { health: 5, bonds: 3 }, f: { sport: 1 }, r: "Two-a-days in August nearly kill you. By October you have teammates for life." },
      { l: "Band, theater or debate", e: { bonds: 4, smarts: 2, happy: 2 }, f: { arts: 1 }, r: "Long bus rides, inside jokes, and one performance you'll remember at fifty." },
      { l: "Nothing. Keep your afternoons", e: { happy: 1 }, r: "Free time is nice. Friday nights are quiet." }]),
    card("t_job", "A job?", "The grocery store is hiring at $17 an hour.", [
      { l: "Work about 10 hours a week", e: { bonds: -1, smarts: 1 }, f: { job: 10 }, r: "Two shifts a week. You learn to show up on time and deal with cranky customers. About $5,500 a year.", why: "jobhours", log: "Got a first job." },
      { l: "Work 25 hours a week", e: { smarts: -4, health: -3, happy: -2 }, f: { job: 25 }, r: "Closing shifts on school nights. The checks are big, about $14,000 a year. You fall asleep in second period.", why: "jobhours", log: "Got a first job, 25 hours a week." },
      { l: "Summers only", e: { happy: 1 }, f: { job: 5 }, r: "Lifeguarding June through August. About $3,500 and a ridiculous tan." },
      { l: "No job. School and activities first", e: { smarts: 2 }, r: "Your parents cover the basics. Your grades show the extra time." }]),
    card("t_pay", "First paycheck", "A real check with your name on it. And taxes taken out, which is rude.", [
      { l: "Spend it. You earned it", e: { happy: 3 }, f: { spender: 1 }, r: "Shoes, food, a concert. It's gone by the next payday, every payday." },
      { l: "Save half", e: { happy: 1 }, f: { saver: 1 }, r: "Half goes to savings before you can touch it. The number gets big faster than you expected.", why: "selfcontrol" },
      { l: "Open a Roth IRA and put in $2,000 a year", e: { smarts: 2 }, f: { saver: 1, roth: 1 }, r: "Your uncle helps you open it. It feels like throwing money into the future. That's exactly what it is.", why: "roth" }], { when: function (S) { return S.f.job; } }),
    card("t_car", "You got your license", "Freedom has a price tag.", function (S) {
      return [
        { l: "No car. Rides, bike, bus", e: { happy: -1 }, r: "You bum rides and plan ahead. Your bank account stays intact.", why: "insurance" },
        { l: "Buy a $4,000 beater with your own money", n: "Then about $2,800 a year", dis: S.cash < 4000 ? "You have " + money(S.cash) + " saved." : "", e: { cash: -4000, happy: 4 }, f: { car: 1 }, r: "It's fifteen years old and smells like crayons. It's yours.", why: "insurance", log: "Bought a first car." },
        { l: "Drive the family's old car", n: "You pay gas, about $1,500 a year", dis: S.tier === "low" ? "Your family doesn't have a spare car." : "", e: { happy: 3 }, f: { car: 1, carfam: 1 }, r: "Your mom's old minivan. Deeply uncool. Seats seven, so you drive everyone everywhere." },
        { l: "Finance an $18,000 car", n: "About $7,000 a year with insurance", dis: !S.f.job ? "No income, no loan." : "", e: { happy: 5 }, f: { car: 1, carloan: 1 }, r: "It's beautiful. A parent cosigns. Your paycheck now belongs to the bank and the insurance company.", why: "car", log: "Financed a car at 16." }];
    }),
    card("t_text", "Buzz", function (S) { return hasCar(S) ? "You're driving home. Your phone lights up on the seat next to you." : "Your friend is driving you home, texting with one hand."; }, function (S) {
      var crash = function (p, txt) { return function (S) { if (chance(p)) { E(S, { health: -10, happy: -5 }); S.cash -= hasCar(S) ? 1500 : 0; S.f.crash = 1; return "You look up too late. The other car is fine. Yours isn't, and your neck hurts for a month." + (hasCar(S) ? " The repair deductible is $1,500." : ""); } return txt; }; };
      return hasCar(S) ? [
        { l: "Leave it until you're parked", e: { smarts: 1 }, r: "It was your mom asking about dinner. It could wait.", why: "teendrive" },
        { l: "Quick glance", r: crash(.06, "Nothing happens. This time."), why: "teendrive" },
        { l: "Text back while driving", r: crash(.16, "You drift over the line and jerk back. Your heart pounds for a mile."), why: "teendrive" }]
        : [{ l: "\"Hey, I'll text for you. Just drive.\"", e: { bonds: 1 }, r: "They hand you the phone. Easy.", why: "teendrive" },
          { l: "Say nothing", r: crash(.08, "You grip the door handle the whole way home."), why: "teendrive" }];
    }),
    card("t_party", "The party", "Somebody's parents are out of town. There are vapes going around and a cooler in the garage.", [
      { l: "Hang out, pass on all of it", e: { bonds: 1, happy: 1 }, r: "You hold a soda all night. Nobody cares as much as you thought they would.", why: "substances" },
      { l: "Try the vape", e: { health: -2 }, r: function (S) { if (chance(.35)) { S.f.vapeHabit = 1; return "It makes you cough. Then you try it again next weekend. By spring you own one and you're hitting it between classes."; } return "It makes you cough and your head spin. You hand it back."; }, why: "substances" },
      { l: "Drink, then call home for a ride", e: { health: -1, bonds: -1 }, r: "Your dad picks you up at midnight in his pajamas. The drive is silent. The next morning he says: I'm glad you called.", why: "teendrive" },
      { l: "Drink, and ride home with a friend who's been drinking", e: { health: -1 }, r: function (S) { if (chance(.1)) { E(S, { health: -12, happy: -6 }); S.f.crash = 1; return "The car goes into a ditch at 40 miles an hour. Everyone lives. You spend the night in the ER, and nobody is the same for a while."; } if (chance(.12)) { S.f.record = 1; E(S, { bonds: -4, happy: -4 }); return "Police lights. Your friend gets a DUI. You get a citation for underage drinking, and it goes on your record."; } return "You make it home. You know it was luck."; }, why: "teendrive" }]),
    card("t_dual", "Junior year classes", "You can take college-level classes at the high school for almost nothing.", function (S) {
      return [
        { l: "Load up on dual credit and AP", dis: S.smarts < 48 ? "You'd need stronger grades to qualify." : "", e: { smarts: 5, happy: -2 }, f: { dc: 1 }, r: "A brutal year. You finish with a semester of college already paid for.", why: "dual" },
        { l: "Standard classes", e: { smarts: 2 }, r: "Steady progress toward the diploma." },
        { l: "Work release and easy electives", e: { cash: 3000, smarts: -1, happy: 1 }, r: "You leave at noon for work. More money now, fewer options later." }];
    }),
    card("t_date", "Somebody likes you", "And you like them back. It's getting serious.", [
      { l: "Date, and keep your friends and goals", e: { happy: 3, bonds: 2 }, r: "It's sweet and a little dramatic. You still make practice and Friday nights with friends." },
      { l: "Go all in. They're your whole world", e: { happy: 3, bonds: -5, smarts: -3 }, r: function (S) { if (chance(.6)) { E(S, { happy: -7 }); return "You drop everything for them. It ends in March. You look around and realize how many people you stopped calling."; } return "You're inseparable. Your friends stop inviting you places."; } },
      { l: "Stay single for now", e: { smarts: 1 }, r: "You tell them you're not ready. It stings for a week." }]),
    card("t_senior", "Senior year", "The last one. How do you spend it?", function (S) {
      return [
        { l: "Apply for every scholarship you can find", e: { smarts: 2, happy: -1 }, f: { scholar: 1 }, r: "Forty essays about overcoming adversity. Most say no. A few say yes, and those few are real money.", why: "college" },
        { l: "Lead a service project", e: { bonds: 4, happy: 2 }, f: { service: 1 }, r: "You organize a food drive that fills two trucks. Adults start treating you like one of them.", why: "volunteer" },
        { l: "Coast. You've earned it", e: { happy: 3, smarts: -4 }, r: "Senioritis is real. Your second-semester grades are ugly, and one college notices.", why: "gpa" },
        { l: "Drop out and work full time", n: "About $9,000 more this year", e: { cash: 9000, smarts: -3 }, f: { dropout: 1 }, r: "You turn in your books in January. The paychecks feel great. The job ads that say \"diploma required\" don't.", why: "dropout", log: "Dropped out of high school." }];
    })
  ], "Checkpoint");

  var tw = P.reg([
    card("tw_hw", "Homework or the game", "There's a new game out. There's also a chemistry lab due.", [
      { l: "Lab first, then play", e: { smarts: 2, happy: 1 }, r: "Done by nine. Guilt-free gaming until eleven." },
      { l: "Play first", e: { happy: 2, smarts: -2 }, r: "You start the lab at 1 a.m. It shows." }]),
    card("tw_sleep", "Midnight", "You're tired, and the group chat is on fire.", [
      { l: "Phone down, lights out", e: { health: 2, smarts: 1 }, r: "You catch up on the chat at breakfast in ninety seconds.", why: "sleep" },
      { l: "Stay up until two", e: { happy: 1, health: -2, smarts: -1 }, r: "You're a zombie through first period." }]),
    card("tw_skip", "Skip day", "Your friends are cutting fourth period to get food.", [
      { l: "Go to class", e: { smarts: 1 }, r: "You take notes for a quiz they don't know about.", why: "attendance" },
      { l: "Go with them", e: { happy: 2, bonds: 1, smarts: -2 }, r: "Great burritos. The school calls your house.", why: "attendance" }]),
    card("tw_test", "Big test tomorrow", "It's worth a fifth of your grade.", [
      { l: "Study group at the library", e: { smarts: 3, bonds: 1 }, r: "Explaining it to someone else is what finally makes it stick." },
      { l: "Cram alone at midnight", e: { smarts: 1, health: -1 }, r: "A B-minus on four hours of sleep." },
      { l: "Sneak answers on your phone", e: { smarts: -2 }, r: function (S) { if (chance(.3)) { E(S, { bonds: -3, happy: -4 }); return "The teacher sees the phone. Zero on the test, a call home, and a note in your file."; } return "You get an A you didn't earn. The final exam will be on the same material."; } }]),
    card("tw_drama", "Group chat drama", "Someone posted a screenshot. Now forty people are piling on a kid you know.", [
      { l: "Stay out of it", e: {}, r: "You mute the chat." },
      { l: "Text the kid to check on them", e: { bonds: 3 }, r: "They write back: thanks, you're the only one who asked.", why: "bullying" },
      { l: "Add a joke of your own", e: { bonds: -2, happy: -1 }, r: "It gets laughs. Then someone screenshots yours." }]),
    card("tw_gym", "After school", "You have two free hours.", [
      { l: "Work out or practice", e: { health: 3, happy: 1 }, r: "You're sore in a good way.", why: "active" },
      { l: "Nap and snacks", e: { happy: 1 }, r: "A deeply satisfying waste of an afternoon." }]),
    card("tw_dinner", "Family dinner", "Friends are meeting up at the same time.", [
      { l: "Eat with your family first", e: { bonds: 3 }, r: "Your little sister tells a story so long you all lose track. You meet your friends an hour late and miss nothing." },
      { l: "Skip dinner", e: { happy: 1, bonds: -2 }, r: "Your plate sits in the microwave." }]),
    card("tw_shoes", "The sneakers", "The shoes you want are $180.", [
      { l: "Buy them", dis: "", e: { cash: -180, happy: 2 }, r: "They look incredible for about three weeks." },
      { l: "Wait for a sale", e: { smarts: 1 }, r: "They drop to $110 in a month. You're still not sure you need them." }], { when: function (S) { return S.cash >= 180; } }),
    card("tw_copy", "Can I see yours?", "A friend didn't do the homework and wants to copy yours before class.", [
      { l: "\"I'll help you do it at lunch\"", e: { bonds: 2, smarts: 1 }, r: "You both get it done. They buy your fries." },
      { l: "Hand it over", e: { bonds: 1 }, r: "The teacher notices two identical wrong answers." },
      { l: "Say no", e: { bonds: -1 }, r: "They're annoyed until Thursday." }]),
    card("tw_curfew", "Curfew", "Curfew is 11. The movie ends at 11:30.", [
      { l: "Text and ask for thirty extra minutes", e: { bonds: 2, happy: 1 }, r: "They say yes. Asking gets you more freedom than sneaking ever did." },
      { l: "Come home late and hope", e: { happy: 1, bonds: -3 }, r: "The porch light is on and your dad is sitting under it." }]),
    card("tw_vol", "Saturday morning", "A teacher needs volunteers to coach little kids' soccer.", [
      { l: "Sign up", e: { bonds: 3, happy: 2 }, f: { service: 1 }, r: "A six-year-old names you their best friend. You go back every week.", why: "volunteer" },
      { l: "Sleep in", e: { health: 1 }, r: "You wake up at noon." }]),
    card("tw_energy", "All-nighter", "Two papers due tomorrow. There are energy drinks in the fridge.", [
      { l: "Do what you can and sleep", e: { smarts: 1, health: 1 }, r: "One good paper, one late paper, and a working brain." },
      { l: "Three energy drinks, no sleep", e: { smarts: 1, health: -3 }, r: "Both papers are in. Your hands shake until fourth period." }]),
    card("tw_help", "Extra help", "Your math teacher offers tutoring before school on Tuesdays.", [
      { l: "Show up", e: { smarts: 3 }, r: "Twenty minutes with a teacher does what three hours alone couldn't.", why: "gpa" },
      { l: "Sleep the extra half hour", e: { health: 1 }, r: "You stay confused." }]),
    card("tw_shift", "Can you cover?", "Your manager needs someone to close on a school night.", [
      { l: "Take the shift", e: { cash: 110, health: -1, smarts: -1 }, r: "An extra $110. You do your homework at the register." },
      { l: "Say you can't", e: { smarts: 1 }, r: "They find someone else. Nobody holds it against you." }], { when: function (S) { return S.f.job >= 10; } }),
    card("tw_lift", "The dare", "At the mall, a friend pockets a pair of earbuds and tells you to grab one too.", [
      { l: "\"I'm out.\" Walk away", e: { bonds: -1, smarts: 1 }, r: "They call you boring. Security stops them at the door ten minutes later." },
      { l: "Take a pair", e: { happy: -1 }, r: function (S) { if (chance(.35)) { S.f.record = 1; E(S, { bonds: -5, happy: -6 }); return "A hand lands on your shoulder outside the store. The police come. You're charged as a juvenile, and it follows you onto applications."; } return "Nobody stops you. You never open the package."; } }]),
    card("tw_down", "Not yourself", "For three weeks you've felt flat and tired. Nothing sounds fun.", [
      { l: "Tell a parent or the school counselor", e: { happy: 6, bonds: 2 }, r: "Saying it out loud is the hardest part. They don't panic. They help you make a plan, and the fog starts to lift.", why: "teensad" },
      { l: "Tell a friend", e: { happy: 4, bonds: 2 }, r: "They say: me too, last year. You're less alone than you thought.", why: "teensad" },
      { l: "Keep it to yourself", e: { happy: -4, health: -1 }, r: "You get good at saying \"I'm fine.\" It takes much longer to pass." }])
  ], "This week");

  var te = P.reg([
    card("te_cut", "The roster", "The coach posts the varsity list.", [
      { l: "Check the list", r: function (S) { if (S.health > 70 || chance(.4)) { E(S, { happy: 5, bonds: 2 }); return "Your name is on it. You read it four times."; } E(S, { happy: -4 }); return "Your name isn't there. JV again. You decide to outwork everyone this year."; } }], { when: function (S) { return S.f.sport; } }),
    card("te_heart", "First heartbreak", "It's over, and it was not your idea.", [
      { l: "Lean on your friends", e: { happy: -2, bonds: 3 }, r: "Ice cream, bad movies, and friends who say all the right mean things." },
      { l: "Shut everyone out", e: { happy: -6, bonds: -2 }, r: "You spend a month in your room with the same playlist." }], { when: function (S) { return S.age >= 15; } }),
    card("te_gpa", "Grandpa", "Your grandfather dies in the fall. It's your first funeral.", [
      { l: "Speak at the service", e: { bonds: 4, happy: -3 }, r: "Your voice cracks on the second sentence. Afterward a dozen people tell you a story about him you'd never heard." },
      { l: "Sit quietly with your family", e: { bonds: 2, happy: -3 }, r: "You hold your grandmother's hand the whole time." }]),
    card("te_bills", "Rent is due", "Your family is short this month. You have money from your job.", [
      { l: "Hand over part of your paycheck", e: { cash: -400, bonds: 5 }, r: "Your mom doesn't want to take it. She takes it. Nobody mentions it again, and everything is different." },
      { l: "Keep your money", e: { bonds: -2 }, r: "They figure it out. Barely." }], { when: function (S) { return S.tier === "low" && S.f.job && S.cash >= 400; } }),
    card("te_rec", "A teacher notices", "Your English teacher wants to recommend you for a summer program at the state university.", [
      { l: "Apply", e: { smarts: 4, happy: 2 }, r: "Two weeks in a dorm. For the first time, college looks like a place for someone like you." },
      { l: "Say no thanks", e: {}, r: "You have a normal summer." }], { when: function (S) { return S.smarts >= 55; } }),
    card("te_ticket", "Blue lights", "You were doing 52 in a 35.", [
      { l: "Take the ticket and slow down", e: { cash: -220, smarts: 1 }, r: "A $220 lesson. Your insurance goes up too.", why: "teendrive" },
      { l: "Argue with the officer", e: { cash: -220, happy: -2 }, r: "Same ticket, plus a lecture." }], { when: hasCar }),
    card("te_break", "Dead battery, and more", "Your car won't start. The mechanic finds three other problems.", [
      { l: "Pay for the repair", e: { cash: -600 }, r: "Six hundred dollars. That's how owning a car goes.", why: "car" },
      { l: "Park it until you can afford it", e: { happy: -2 }, r: "Back to the bus for two months." }], { when: function (S) { return hasCar(S) && !S.f.carfam; } }),
    card("te_lead", "Shift lead", "Your manager offers you shift lead. A dollar more an hour, and more responsibility.", [
      { l: "Take it", e: { smarts: 2, happy: 2 }, f: { lead: 1 }, r: "You learn to count a drawer, handle a no-show, and be the one who decides." },
      { l: "Stay where you are", e: {}, r: "Less stress. Same pay." }], { when: function (S) { return S.f.job >= 10 && S.age >= 16; } }),
    card("te_hurt", "Injury", "You land wrong at practice and feel a pop.", [
      { l: "Do every minute of the physical therapy", e: { health: -3, smarts: 1 }, r: "Six boring weeks of bands and balance boards. You come back at full strength." },
      { l: "Rush back for the big game", e: { health: -8, happy: 1 }, r: "You play. It never quite heals right." }], { when: function (S) { return S.f.sport; } }),
    card("te_shift2", "Friends change", "Your old friend group is drifting toward things you're not into.", [
      { l: "Find new people", e: { bonds: 2, happy: -1 }, r: "It's awkward to start over at sixteen. By spring you have a new table." },
      { l: "Go along to keep the group", e: { bonds: 1, smarts: -2, health: -1 }, r: "You stay in. You like yourself a little less." }], { when: function (S) { return S.age >= 15; } })
  ], "Life happens");
  P.TEEN = { end: 18, cp: { 13: ["t_social", "t_crowd"], 14: ["t_sched", "t_act"], 15: ["t_job", "t_pay"], 16: ["t_car", "t_text"], 17: ["t_party", "t_dual", "t_date"], 18: ["t_senior"] }, week: tw, ev: te };
})();
