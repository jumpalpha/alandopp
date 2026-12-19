/* Pick Your Life: data. Numbers come from the sources in FACTS (read Dec 2026). */
var PYL = { rand: Math.random };

/* Research notes shown behind "Real-life odds". t = finding, s = source, u = link */
PYL.FACTS = {
  sleep: { t: "Kids 6 to 12 need 9 to 12 hours of sleep. Short sleep is linked to attention, behavior and learning problems.", s: "American Academy of Sleep Medicine consensus", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4877308" },
  reading: { t: "In a study of about 6,000 children, reading for fun was linked to bigger gains in vocabulary, spelling and math than having a parent with a degree.", s: "UCL Centre for Longitudinal Studies", u: "https://cls.ucl.ac.uk/reading-for-pleasure-puts-children-ahead-in-the-classroom-study-finds/" },
  music: { t: "Music lessons do not reliably raise grades or IQ once studies are well controlled. They do make you a musician.", s: "Sala & Gobet meta-analysis, 54 studies", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7683441" },
  bullying: { t: "Children who were bullied had about 4 times the rate of anxiety disorders as adults. Kids who bullied others had worse outcomes too.", s: "NIMH, Great Smoky Mountains Study", u: "https://www.nimh.nih.gov/news/science-news/2013/bullying-exerts-psychiatric-effects-into-adulthood" },
  selfcontrol: { t: "In a 32-year study of 1,037 children, those with the most self-control were far less likely to have money trouble, health problems or a criminal record as adults.", s: "Dunedin Study, PNAS", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3041102" },
  screens: { t: "Tweens average about five and a half hours of entertainment screen time a day.", s: "Common Sense Media census", u: "https://about.commonsensemedia.org/press-room/press-releases/two-years-into-the-pandemic-media-use-has-increased-17-among-tweens-and-teens" },
  active: { t: "Kids 6 to 17 need 60 minutes or more of activity every day.", s: "CDC guidelines", u: "https://www.cdc.gov/physical-activity-basics/guidelines/children.html" },
  breakfast: { t: "A-students are about twice as likely as D and F students to eat breakfast every day. This is a link, not proof of cause.", s: "CDC", u: "https://cdc.gov/healthy-schools/health-academics/diet-grades.html" },
  chores: { t: "Evidence that chores build later success is weak and mixed. They do build skills and help the family.", s: "Tepper et al. 2022; ScienceDaily 2019", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9796572/" },
  social: { t: "Teens average 3.5 hours a day on social media. More than 3 hours is linked to double the risk of depression and anxiety symptoms. Cause is debated.", s: "U.S. Surgeon General advisory", u: "https://www.hhs.gov/sites/default/files/sg-youth-mental-health-social-media-summary.pdf" },
  gpa: { t: "High school GPA predicted college graduation about 5 times better than ACT scores. About 20% graduated with a GPA under 1.5, about 80% with 3.75 or higher.", s: "University of Chicago, 55,084 students", u: "https://news.uchicago.edu/story/test-scores-dont-stack-gpas-predicting-college-success" },
  jobhours: { t: "Working under 20 hours a week in high school showed no harm. Over 20 hours was linked to lower school engagement and more substance use.", s: "University of Washington", u: "https://www.washington.edu/news/2011/02/09/working-more-than-20-hours-a-week-in-high-school-can-harm-grades-uw-researcher-finds/" },
  teendrive: { t: "Per mile, teen drivers are in fatal crashes about 3 times as often as drivers 20 and older. 39% of teen drivers said they texted while driving.", s: "IIHS; CDC", u: "https://www.iihs.org/topics/fatality-statistics/detail/teenagers" },
  insurance: { t: "Adding a 16-year-old to a parent's car insurance costs about $7,658 a year on average.", s: "The Zebra, 2025", u: "https://www.thezebra.com/resources/car-insurance/teen-driving-report/" },
  substances: { t: "Among 12th graders, 67% used no alcohol, cannabis or nicotine in the past month. Most teens are not doing it.", s: "NIDA, Monitoring the Future 2024", u: "https://nida.nih.gov/news-events/news-releases/2024/12/reported-use-of-most-drugs-among-adolescents-remained-low-in-2024" },
  dual: { t: "81% of dual-credit students went to college the next year, versus about 70% overall, and more finished a credential.", s: "Community College Research Center", u: "https://ccrc.tc.columbia.edu/press-releases/dual-enrollment-boosts-college-success-but-gaps-remain.html" },
  roth: { t: "About $2,300 a year invested from age 15 at 6% grows to roughly $707,000 by 65.", s: "Schwab", u: "https://www.schwab.com/learn/story/roth-ira-for-kids" },
  teensad: { t: "40% of high schoolers report persistent sadness. Talking to someone is the most common first step that helps.", s: "CDC YRBS 2023", u: "https://cdc.gov/yrbs/dstr/pdf/YRBS-2023-Data-Summary-Trend-Report.pdf?os=0" },
  attendance: { t: "Missing about 10% of school days is one of the strongest early signs a student will not graduate.", s: "Attendance Works research summary", u: "https://www.attendanceworks.org/wp-content/uploads/2017/06/Chronic-Absence-Research-Summary-1-pager-4.26.16.pdf" },
  dropout: { t: "Full-time workers without a diploma earn a median of about $40,000 a year, versus $50,200 with a diploma and $82,100 with a bachelor's. Unemployment runs 6.1%, 4.3% and 2.8%.", s: "Bureau of Labor Statistics, 2025", u: "https://www.bls.gov/emp/tables/unemployment-earnings-education.htm" },
  college: { t: "Public in-state tuition is about $12,290 a year and private about $46,350 before aid. About 47% of graduates borrow, averaging about $30,000.", s: "College Board 2026", u: "https://research.collegeboard.org/trends/college-pricing/highlights" },
  completion: { t: "About 61% of students who start college finish a credential within six years. About 30% leave with nothing but the bills.", s: "National Student Clearinghouse", u: "https://www.studentclearinghouse.org/news/college-completion-rates-hold-steady-at-recent-highs/" },
  trades: { t: "Electricians and plumbers earn a median of about $63,000 after a 4 to 5 year paid apprenticeship. The top tenth clear $108,000.", s: "BLS Occupational Outlook Handbook", u: "https://www.bls.gov/ooh/construction-and-extraction/electricians.htm" },
  military: { t: "A new enlistee earns about $28,900 a year in base pay with housing and food covered. After 36 months, the GI Bill pays full in-state public tuition plus a housing allowance.", s: "VA.gov; 2026 pay tables", u: "https://www.va.gov/education/about-gi-bill-benefits/post-9-11/" },
  lifetime: { t: "Median lifetime earnings: $1.6 million with a diploma, $2.0 million with an associate degree, $2.8 million with a bachelor's.", s: "Georgetown CEW", u: "https://cew.georgetown.edu/wp-content/uploads/cew-college_payoff_2021-fr.pdf" },
  business: { t: "About 80% of new businesses survive one year, 51% survive five, and 35% survive ten.", s: "Bureau of Labor Statistics", u: "https://www.bls.gov/opub/ted/2024/34-7-percent-of-business-establishments-born-in-2013-were-still-operating-in-2023.htm" },
  home: { t: "The median single-family home sells for about $434,900. First-time buyers put a median 9% down, and their median age is 40.", s: "National Association of Realtors, 2026", u: "https://www.nar.realtor/newsroom/first-time-home-buyer-share-inches-up-to-22-median-age-remains-at-record-high-of-40" },
  rent: { t: "Median rent with utilities is about $1,487 a month.", s: "Census ACS", u: "https://www.census.gov/newsroom/press-releases/2025/acs-1-year-estimates.html" },
  car: { t: "Owning a new car costs about $12,863 a year. Depreciation is the biggest piece. The average new car sells for $51,091, used for $26,955.", s: "AAA 2026; Cox Automotive", u: "https://www.kbb.com/car-news/aaa-hybrids-come-out-on-top-in-2026-ownership-cost-study/" },
  kidcost: { t: "Raising a child to 18 costs about $303,000, around $16,900 a year. Infant day care averages $17,264 a year.", s: "LendingTree 2026", u: "https://www.lendingtree.com/debt-consolidation/raising-a-child-study/" },
  parenting: { t: "Most parents call it rewarding. 41% also say it is tiring most of the time, and 62% say it is harder than they expected.", s: "Pew Research", u: "https://www.pewresearch.org/social-trends/2023/01/24/parenting-in-america-today/" },
  wedding: { t: "The average wedding costs about $34,200.", s: "The Knot 2026", u: "https://www.theknot.com/content/average-wedding-cost" },
  marriage: { t: "78% of marriages begun at 25 or older reach 10 years. Of teen marriages, 37% reach 20 years. Bachelor's degree holders: 78% reach 20 years.", s: "CDC National Center for Health Statistics", u: "https://www.cdc.gov/nchs/data/nhsr/nhsr049.pdf" },
  married: { t: "61% of married adults rate their lives as thriving, versus 45% of never-married adults. It is a link, not a guarantee.", s: "Gallup", u: "https://news.gallup.com/poll/642590/married-americans-thriving-higher-rates-unmarried-adults.aspx" },
  divorce: { t: "A divorce costs a median of about $7,000 and an average of $11,300, more with disputes over children.", s: "Martindale-Nolo survey", u: "https://www.fool.com/money/research/average-cost-of-divorce" },
  invest: { t: "$200 a month from age 22 grows to about $655,000 by 65 at historic stock returns. Starting at 32 gives about $309,000.", s: "CFA Institute return data; our arithmetic", u: "https://rpc.cfainstitute.org/research/foundation/2026/past-100-years-us-markets" },
  match: { t: "The most common 401(k) match is 50 cents per dollar on the first 6% of pay.", s: "Vanguard, How America Saves 2026", u: "https://workplace.vanguard.com/content/dam/inst/iig-transformation/has/2026/pdf/HowAmericaSaves2026.pdf" },
  cards: { t: "Credit cards charge about 22% interest on carried balances.", s: "Federal Reserve G.19", u: "https://www.federalreserve.gov/releases/g19/20261207/g19.pdf" },
  emergency: { t: "37% of adults could not cover a $400 surprise with cash.", s: "Federal Reserve, 2025", u: "https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-executive-summary.htm" },
  networth: { t: "Median family net worth: $33,000 under 35, $155,600 at 35 to 44, $253,700 at 45 to 54, $411,900 at 55 to 64.", s: "Federal Reserve Survey of Consumer Finances", u: "https://www.federalreserve.gov/publications/files/scf26.pdf" },
  ss: { t: "The average retired worker gets about $2,170 a month from Social Security. Claiming at 62 cuts the check 30% for life.", s: "Social Security Administration", u: "https://www.ssa.gov/benefits/retirement/planner/agereduction.html" },
  city: { t: "The priciest metros cost about 30% more than rural America, and housing gaps are far larger.", s: "Bureau of Economic Analysis", u: "https://apps.bea.gov/scb/infographics/2026/0526-rpp.pdf" },
  family: { t: "55% of Americans live within an hour of extended family. One in five grandparents gave 100 or more hours of child care.", s: "Pew Research", u: "https://www.pewresearch.org/short-reads/2022/05/18/more-than-half-of-americans-live-within-an-hour-of-extended-family/" },
  lonely: { t: "Social isolation is linked to a 29% higher risk of early death, on par with smoking up to 15 cigarettes a day.", s: "U.S. Surgeon General advisory", u: "https://www.hhs.gov/sites/default/files/surgeon-general-social-connection-advisory.pdf" },
  harvard: { t: "In an 80-year study, how happy people were in their relationships at 50 predicted their health at 80 better than cholesterol did.", s: "Harvard Study of Adult Development", u: "https://news.harvard.edu/gazette/story/2017/04/over-nearly-80-years-harvard-study-has-been-showing-how-to-live-a-healthy-and-happy-life/" },
  habits: { t: "Five habits (not smoking, healthy weight, daily activity, light drinking, good diet) are linked to 12 to 14 more years of life from age 50.", s: "Harvard T.H. Chan School", u: "https://news.harvard.edu/gazette/story/2018/04/5-healthy-habits-may-increase-life-expectancy-by-decade-or-more" },
  smoking: { t: "Smoking costs at least 10 years of life. Quitting by about 40 avoids roughly 90% of the extra risk.", s: "Jha et al., NEJM", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3547248" },
  exercise: { t: "150 to 300 minutes of moderate exercise a week is linked to about 20% lower risk of death.", s: "American Heart Association", u: "https://newsroom.heart.org/news/new-study-finds-lowest-risk-of-death-was-among-adults-who-exercised-150-600-minutesweek" },
  drinking: { t: "Heavy drinking (over about 25 drinks a week) is linked to 4 to 5 fewer years of life. About 1 in 10 Americans has an alcohol use disorder, and only 1 in 5 who need treatment get it.", s: "The Lancet 2018; SAMHSA", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5899998" },
  therapy: { t: "About 13% of people are depressed at any time. With therapy 41% respond, versus 17% with usual care. It helps many people, not everyone.", s: "CDC; Cuijpers et al.", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8457213" },
  faith: { t: "Weekly attendance at religious services is linked to 25 to 35% lower mortality and less depression and divorce. Showing up with a group matters more than private belief, and other causes cannot be ruled out.", s: "VanderWeele, Harvard Chan School", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5665144/" },
  secular: { t: "Confident non-believers scored as well on wellbeing as confident believers. People unsure of their worldview scored lowest. Being settled and belonging to a group seem to drive the benefit.", s: "Galen & Kloet, 2011", u: "https://informahealthcare.com/doi/full/10.1080/13674676.2010.510829" },
  volunteer: { t: "Adults over 50 who volunteered 100 or more hours a year had 44% lower mortality and a stronger sense of purpose.", s: "Kim et al., 2020", u: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7375895" },
  income: { t: "Happiness keeps rising with income on average, but each doubling buys less. For the least happy people it levels off near $100,000.", s: "Killingsworth, Kahneman & Mellers", u: "https://knowledge.wharton.upenn.edu/article/does-money-buy-happiness-heres-what-the-research-says/" },
  raises: { t: "Pay grows about 6.5% a year from 18 to 24, 3.3% from 25 to 34, 1.9% from 35 to 44, then flattens. People hold about 13 jobs by 58.", s: "BLS National Longitudinal Survey", u: "https://www.bls.gov/news.release/nlsoy.nr0.htm" },
  life: { t: "U.S. life expectancy is 79.0 years.", s: "CDC, 2024 data", u: "https://www.cdc.gov/nchs/pressroom/releases/20260129.html" },
  medical: { t: "About 27% of adults say they or their family owe medical debt.", s: "Urban Institute", u: "https://www.axios.com/2026/10/09/quarter-americans-medical-debt" }
};

/* Careers. pay = BLS May 2025 median. need = credentials. joy/stress/hours are game judgment (-2..2). */
PYL.CAREERS = [
  { id: "fastfood", n: "Fast food crew", pay: 31200, need: [], joy: -1, stress: 1, hours: 1, ben: 0, lay: .07 },
  { id: "retail", n: "Retail sales", pay: 35560, need: [], joy: -1, stress: 0, hours: 1, ben: 0, lay: .06 },
  { id: "warehouse", n: "Warehouse worker", pay: 38220, need: [], joy: -1, stress: 1, hours: 0, ben: 1, lay: .06 },
  { id: "trucker", n: "Truck driver", pay: 58640, need: ["hs"], fee: 5000, feeN: "CDL school", joy: 0, stress: 1, hours: 2, ben: 1, lay: .04 },
  { id: "realtor", n: "Real estate agent", pay: 52830, need: ["hs"], fee: 1200, feeN: "license", joy: 1, stress: 1, hours: 1, ben: 0, lay: .05, swing: .35 },
  { id: "farmer", n: "Farmer or rancher", pay: 89900, need: ["hs", "farm"], joy: 2, stress: 1, hours: 2, ben: 0, lay: .01, swing: .4 },
  { id: "electrician", n: "Electrician", pay: 63190, need: ["t_electrician"], joy: 1, stress: 0, hours: 0, ben: 1, lay: .03 },
  { id: "plumber", n: "Plumber", pay: 63800, need: ["t_plumber"], joy: 1, stress: 0, hours: 0, ben: 1, lay: .03 },
  { id: "welder", n: "Welder", pay: 53750, need: ["t_welder"], joy: 0, stress: 1, hours: 0, ben: 1, lay: .04 },
  { id: "hvac", n: "HVAC technician", pay: 61010, need: ["t_hvac"], joy: 0, stress: 0, hours: 0, ben: 1, lay: .03 },
  { id: "police", n: "Police officer", pay: 77310, need: ["hs", "clean"], minAge: 21, joy: 1, stress: 2, hours: 1, ben: 1, pen: 1, lay: .01 },
  { id: "fire", n: "Firefighter", pay: 59280, need: ["hs", "fit"], joy: 2, stress: 1, hours: 1, ben: 1, pen: 1, lay: .01 },
  { id: "hygienist", n: "Dental hygienist", pay: 98100, need: ["dh"], joy: 1, stress: 0, hours: -1, ben: 1, lay: .02 },
  { id: "nurse", n: "Registered nurse", pay: 97550, need: ["rn"], joy: 1, stress: 2, hours: 1, ben: 1, lay: .01 },
  { id: "teacher", n: "Teacher", pay: 68000, need: ["bach", "m_edu"], joy: 2, stress: 1, hours: 0, ben: 1, pen: 1, lay: .01, ms: 1 },
  { id: "social", n: "Social worker", pay: 61780, need: ["bach", "m_arts|m_edu"], joy: 1, stress: 2, hours: 0, ben: 1, lay: .02, ms: 1 },
  { id: "designer", n: "Graphic designer", pay: 62960, need: ["bach", "m_arts"], joy: 1, stress: 0, hours: 0, ben: 1, lay: .06 },
  { id: "clergy", n: "Pastor or clergy", pay: 60810, need: ["bach", "faith"], joy: 2, stress: 1, hours: 1, ben: 1, lay: .01 },
  { id: "accountant", n: "Accountant", pay: 83680, need: ["bach", "m_biz"], joy: 0, stress: 1, hours: 1, ben: 1, lay: .03, ms: 1 },
  { id: "engineer", n: "Mechanical engineer", pay: 104110, need: ["bach", "m_stem"], joy: 1, stress: 0, hours: 0, ben: 1, lay: .03, ms: 1 },
  { id: "software", n: "Software developer", pay: 135980, need: ["bach", "m_stem"], joy: 1, stress: 1, hours: 0, ben: 1, lay: .05 },
  { id: "pharmacist", n: "Pharmacist", pay: 140910, need: ["pharmd"], joy: 0, stress: 1, hours: 0, ben: 1, lay: .02 },
  { id: "lawyer", n: "Lawyer", pay: 159670, need: ["jd"], joy: 0, stress: 2, hours: 2, ben: 1, lay: .03 },
  { id: "physician", n: "Family physician", pay: 244180, need: ["md"], joy: 1, stress: 2, hours: 2, ben: 1, lay: .005 }
];
PYL.SPECIAL_JOBS = {
  military: { id: "military", n: "U.S. military", pay: 34000, joy: 1, stress: 1, hours: 2, ben: 1, lay: 0 },
  biz: { id: "biz", n: "Business owner", pay: 60000, joy: 2, stress: 2, hours: 2, ben: 0, lay: 0 },
  resident: { id: "resident", n: "Medical resident", pay: 68000, joy: 0, stress: 2, hours: 2, ben: 1, lay: 0 }
};

/* The character set. tier = family money. look = avatar parameters. */
PYL.CHARACTERS = [
  { id: "maya", name: "Maya", last: "Torres", tier: "low", town: "city edge", trait: "Helper", traitN: "People come first for her. Relationships start higher.", bio: "Oldest of four in a loud, crowded apartment. Money is tight. Love is not.", st: { bonds: 12 }, look: { skin: "#b9774f", hair: "#2a1a14", style: 2, shirt: "#d6455b" } },
  { id: "jake", name: "Jake", last: "Miller", tier: "mid", town: "farm town", trait: "Hard worker", traitN: "Raises come faster. Can take over the family farm.", bio: "Up before the bus to feed calves. His grandpa's land has been in the family 90 years.", st: { health: 6 }, farm: 1, look: { skin: "#e9b995", hair: "#b0793a", style: 0, shirt: "#3f7d4f" } },
  { id: "aisha", name: "Aisha", last: "Bell", tier: "low", town: "small city", trait: "Bookworm", traitN: "Smarts start higher. Scholarships come easier.", bio: "Raised by her grandma, who checks her homework and takes no excuses.", st: { smarts: 12 }, look: { skin: "#6b4530", hair: "#17100d", style: 3, shirt: "#f2b632" } },
  { id: "ethan", name: "Ethan", last: "Park", tier: "high", town: "suburb", trait: "Planner", traitN: "Starts with savings. Carries family pressure.", bio: "Two engineer parents, a color-coded calendar, and a college fund opened the day he was born.", st: { smarts: 5, happy: -6 }, look: { skin: "#e6c39f", hair: "#15120f", style: 1, shirt: "#3567b8" } },
  { id: "sofia", name: "Sofia", last: "Reyes", tier: "mid", town: "big city", trait: "Hustler", traitN: "A business she starts is more likely to survive.", bio: "Grew up rolling silverware at her parents' restaurant and counting the till at close.", st: { smarts: 3, bonds: 3 }, hustle: 1, look: { skin: "#c98f63", hair: "#3a2216", style: 4, shirt: "#7b4fb5" } },
  { id: "marcus", name: "Marcus", last: "Green", tier: "low", town: "mid-size city", trait: "Athlete", traitN: "Health starts higher and holds up longer.", bio: "It's him and his dad. Dad works nights. The gym down the street is his second home.", st: { health: 14 }, look: { skin: "#4f3324", hair: "#120d0a", style: 1, shirt: "#e06a2c" } },
  { id: "lily", name: "Lily", last: "Chen", tier: "high", town: "suburb", trait: "Curious", traitN: "Learns fast. Starts with fewer close ties.", bio: "An only child who has moved five times for her mom's job. Good at starting over.", st: { smarts: 8, bonds: -10 }, look: { skin: "#f0cfae", hair: "#1c1513", style: 2, shirt: "#2e9c8f" } },
  { id: "sam", name: "Sam", last: "Carter", tier: "mid", town: "small town", trait: "Charmer", traitN: "Starts happier. Meets people easily.", bio: "The middle kid and the class clown. Teachers sigh. Everybody else laughs.", st: { happy: 9, bonds: 4, smarts: -4 }, charm: 1, look: { skin: "#f1c7a3", hair: "#7a3e1d", style: 0, shirt: "#58a13a" } }
];

PYL.NAMES = {
  partner: ["Jordan", "Taylor", "Alex", "Casey", "Morgan", "Riley", "Jamie", "Avery", "Quinn", "Drew", "Reese", "Cameron"],
  kid: ["Emma", "Noah", "Olivia", "Liam", "Ava", "Mateo", "Mia", "Elijah", "Zoe", "Lucas", "Nora", "Isaac", "Ruby", "Owen"]
};

/* Money model. All dollars are today's dollars; rates are after inflation. */
PYL.M = {
  homeMedian: 434900, rentYear: 17844, mortRate: .045, loanRate: .04, ccRate: .19,
  stockMean: .055, stockSd: .13, homeGrow: .01, kidYear: 13500, daycare: 14500,
  loc: { home: { cost: 1, house: .85, wage: 1, n: "your hometown" }, city: { cost: 1.25, house: 1.6, wage: 1.2, n: "the big city" }, far: { cost: .9, house: .65, wage: .93, n: "a small town far away" } },
  live: { frugal: 14000, normal: 21000, lavish: 36000 },
  start: { low: 600, mid: 3000, high: 12000 }, inherit: { low: 4000, mid: 45000, high: 260000 }
};
