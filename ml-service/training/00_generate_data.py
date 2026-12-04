import csv
import random
import os

CATEGORIES = [
    "Hostel",
    "Academic",
    "Infrastructure",
    "Mess/Canteen",
    "Transport",
    "IT/Network",
    "Administration",
    "Safety/Harassment"
]

DEPARTMENT_MAP = {
    "Hostel": "Hostel Administration (Warden Office)",
    "Academic": "Academic Section & Examination Cell",
    "Infrastructure": "Estate & Campus Maintenance",
    "Mess/Canteen": "Mess & Food Quality Committee",
    "Transport": "Transport Department",
    "IT/Network": "IT Services & Network Support",
    "Administration": "General Administration Office",
    "Safety/Harassment": "Internal Complaints Committee (Safety & Discipline)"
}

# Rich campus templates per category with urgency variations
CATEGORY_TEMPLATES = {
    "Hostel": [
        ("The water supply in {block} {floor} has been completely cut off for the last {time_period}. Students are unable to bathe or use restrooms.", "High"),
        ("Severe water leakage from the ceiling in room {room_no} of {block}. It is flooding the floor and dampening mattress.", "High"),
        ("Electrical spark and burning smell coming from the switchboard in room {room_no}, {block}. Immediate hazard!", "Critical"),
        ("Room ceiling fan is making a screeching noise and rotating very slowly in room {room_no}.", "Low"),
        ("The geyser in the 3rd floor bathroom of {block} is broken and not heating water during cold winter mornings.", "Medium"),
        ("Stray dogs entered {block} corridors and are barking aggressively near room {room_no}.", "High"),
        ("Broken window latch in room {room_no} allows cold wind and rain inside.", "Low"),
        ("The washing machines in {block} laundry room are completely out of order since Monday.", "Medium"),
        ("Cockroaches and insects infestation in the bathroom drains on the {floor} of {block}.", "Medium"),
        ("Hostel curfew biometric machine is constantly glitching and failing to record exit/entry.", "Low"),
        ("Emergency: Elevator in {block} suddenly stopped between floors 4 and 5 with two students trapped inside!", "Critical"),
        ("Common room TV and table tennis equipment have been damaged and need replacement.", "Low")
    ],
    "Academic": [
        ("Discrepancy in the mid-term grade sheet for {subject_code}. Professor has not updated internal marks despite submission.", "Medium"),
        ("The professor for {subject_name} has missed 6 consecutive lectures without any substitute teacher or notification.", "High"),
        ("Hall ticket for the upcoming semester examinations has not been generated on the ERP portal due to a technical error.", "High"),
        ("Exam timetable has overlapping time slots for two core subjects: {subject_code} and {subject_code_2}.", "Critical"),
        ("Request for re-evaluation of {subject_name} answer script submitted two weeks ago is still pending with the exam cell.", "Medium"),
        ("Classroom projector in {lecture_hall} is flickering badly and unreadable during morning lectures.", "Low"),
        ("The syllabus for {subject_name} is only 40% completed with end-semester exams scheduled next week.", "High"),
        ("Textbooks and reference materials listed in curriculum are unavailable in the departmental library.", "Low"),
        ("Lab instructor was absent during the mandatory practical exam for {subject_code}.", "Medium"),
        ("Continuous internal assessment marks calculated incorrectly on student dashboard.", "Medium")
    ],
    "Infrastructure": [
        ("Major pipe burst near {location_building} causing huge water wastage and flooding the walkway.", "High"),
        ("Exposed live electrical cables hanging from the lamppost near {location_path}. High danger of electrocution!", "Critical"),
        ("Central library AC has been broken for 4 days making the study hall suffocating.", "Medium"),
        ("The main entrance stairs of {location_building} are cracked and slippery after rain.", "Medium"),
        ("Streetlights along the pathway from {location_path} are completely dark at night.", "High"),
        ("Restroom taps in {location_building} are leaking continuously and drainage is choked.", "Medium"),
        ("Elevator in {location_building} is vibrating violently and skipping floor stops.", "High"),
        ("Broken benches and desks in lecture hall {room_no} causing discomfort during classes.", "Low"),
        ("Fallen tree branch blocking the primary vehicular route behind {location_building}.", "High"),
        ("Water cooler on the second floor of {location_building} dispensing dirty muddy water.", "Critical")
    ],
    "Mess/Canteen": [
        ("Found dead insect/cockroach inside the vegetable curry served during lunch at {mess_name}!", "Critical"),
        ("Students fell sick with food poisoning and stomach ache after eating dinner at {mess_name} last night.", "Critical"),
        ("Drinking water filter in {mess_name} smells foul and has visible suspended dirt particles.", "High"),
        ("The chapati served in {mess_name} was burnt, uncooked inside, and utterly inedible today.", "Medium"),
        ("Shortage of food items during dinner; mess ran out of meals at 8:45 PM before all students could eat.", "High"),
        ("Canteen staff are handling cooked food items with bare dirty hands and not wearing gloves or hairnets.", "Medium"),
        ("Mess hall tables and floor are extremely greasy and not cleaned between breakfast and lunch shifts.", "Low"),
        ("High prices charged for basic snacks in cafeteria exceeding MRP printed on packaged products.", "Low"),
        ("Stale sour milk served during morning breakfast tea counter in {mess_name}.", "High"),
        ("Lack of adequate seating capacity in {mess_name} leads to 30-minute standing queues during peak lunch.", "Low")
    ],
    "Transport": [
        ("Campus shuttle bus route {route_no} failed to arrive this morning leaving 50 students stranded before exams.", "High"),
        ("Campus bus driver was driving rashly, speeding over 60 km/h and overtaking recklessly on campus roads.", "Critical"),
        ("Brakes of shuttle bus {route_no} were squealing loudly and seemed unresponsive when coming down the slope.", "Critical"),
        ("Bus timings are not aligned with evening lab release times causing students to miss the last trip.", "Medium"),
        ("Overcrowding in 8:30 AM bus route {route_no}; more than 70 students packed into a 40-seater bus.", "Medium"),
        ("Air conditioning in the green campus electric shuttle has not been working all week.", "Low"),
        ("No wheelchair ramp or disabled assistance available in the campus morning transport buses.", "Medium"),
        ("Bus stop shelter near {location_building} roof is damaged and leaks heavily during rains.", "Low"),
        ("Students with valid transport pass denied entry by conductor on bus route {route_no}.", "Medium"),
        ("Campus shuttle timetable display board at main gate has been turned off and non-functional.", "Low")
    ],
    "IT/Network": [
        ("Campus Wi-Fi ({wifi_ssid}) has been totally down in {block} since yesterday evening.", "High"),
        ("Student portal / ERP server is throwing 500 internal server error during subject registration deadline.", "Critical"),
        ("Ethernet ports in computer lab {lab_no} have no internet connectivity for upcoming online coding test.", "High"),
        ("College official email account is locked and password reset link is not being received.", "Medium"),
        ("Extremely slow internet speed below 100 kbps across {block} making online learning impossible.", "Medium"),
        ("Firewall is blocking legitimate academic research portals like IEEE Xplore, ScienceDirect, and GitHub.", "Medium"),
        ("Frequent Wi-Fi disconnections every 5 minutes in {location_building} library reading zone.", "Low"),
        ("Hostel Wi-Fi router in corridor {floor} has a red blinking light and no SSID broadcast.", "Medium"),
        ("Anti-virus expired warning showing on all systems in department lab {lab_no}.", "Low"),
        ("Security incident: Phishing email received by all students from compromised college staff address.", "Critical")
    ],
    "Administration": [
        ("Scholarship disbursement documents submitted 2 months ago have not been processed by the accounts desk.", "High"),
        ("Delay in issuing Bonafide Certificate required for passport application deadline tomorrow.", "High"),
        ("Fee payment receipt not updated on student portal despite bank transaction being successful.", "Medium"),
        ("Administrative staff at counter {counter_no} was rude, uncooperative, and refused to accept forms.", "Medium"),
        ("Refund for hostel caution deposit from previous semester still not credited.", "Medium"),
        ("ID card replacement application submitted 3 weeks ago has not been printed yet.", "Low"),
        ("Office counter {counter_no} remained closed during designated student grievance hours without notice.", "Medium"),
        ("Discrepancy in attendance percentage calculated by administration office preventing exam clearance.", "Critical"),
        ("Medical leave application with doctor certificate rejected without providing any valid reason.", "Medium"),
        ("Campus store overcharging students for laboratory observation notebooks and record sheets.", "Low")
    ],
    "Safety/Harassment": [
        ("Urgent: A senior student group is aggressively ragging and intimidating first-year juniors near {block} entrance.", "Critical"),
        ("Report of sexual harassment and inappropriate verbal comments directed at female students near {location_path}.", "Critical"),
        ("Stalker following a female student from library to {block} late in the evening past 9 PM.", "Critical"),
        ("Physical fight and violent altercation broke out between student groups outside {mess_name}.", "Critical"),
        ("Unauthorized outside individuals trespassing inside {block} girls hostel boundary wall after midnight.", "Critical"),
        ("Security guard was found sleeping and unattended at the main gate checkpoint around 2 AM.", "High"),
        ("CCTV surveillance cameras on the walkway between {location_path} are broken and non-operational.", "High"),
        ("Cyberbullying and malicious defamatory posts targeting a student on anonymous social college channels.", "High"),
        ("Security guard exhibited inappropriate behavior and harassed students demanding money at the entry gate.", "Critical"),
        ("Inadequate night lighting and complete absence of security patrolling along the secluded north perimeter road.", "High")
    ]
}

# Fill-in options for templates
BLOCKS = ["Block A (Ganga)", "Block B (Yamuna)", "Block C (Kaveri)", "Block D (Godavari)", "Narmada Hostel", "Brahmaputra Hostel"]
FLOORS = ["ground floor", "1st floor", "2nd floor", "3rd floor", "4th floor"]
ROOMS = [f"{b}{n}" for b in [1, 2, 3, 4] for n in range(101, 125)]
SUBJECT_CODES = ["CS301 (Operating Systems)", "CS402 (Machine Learning)", "EC204 (Signals & Systems)", "IT305 (Database Management)", "ME201 (Thermodynamics)"]
SUBJECT_NAMES = ["Data Structures & Algorithms", "Deep Learning", "Compiler Design", "Computer Networks", "Software Engineering"]
HALLS = ["LH-101", "LH-203", "Auditorium Hall B", "Seminar Hall 1", "Nano Science Lecture Hall"]
BUILDINGS = ["Main Academic Block", "Mechanical Engineering Block", "Science & Humanities Block", "Central Library", "Computer Science Complex"]
PATHS = ["Library to Girls Hostel pathway", "Sports Complex to North Gate road", "Main Gate to Admin Block boulevard", "Canteen to Hostels quadrangle"]
MESS_NAMES = ["Central Boys Mess", "Annapurna Dining Hall", "South Campus Canteen", "Girls Hostel Mess 1", "Campus Food Court"]
ROUTES = ["Route 3 (South Campus Express)", "Route 7 (City Shuttle)", "Route 12 (Railway Station Shuttle)", "Internal Green Bus A"]
LABS = ["AI Research Lab", "IoT & Embedded Systems Lab", "Cloud Computing Lab 2", "Data Structures Lab"]
WIFI_SSIDS = ["Campus_Secure_WiFi", "Student_HighSpeed_WLAN", "Hostel_Mesh_Net"]

PARAPHRASES = [
    "Please look into this as soon as possible.",
    "This has been an ongoing issue causing immense trouble to students.",
    "Kindly take urgent corrective action.",
    "We have already complained verbally multiple times but no action was taken.",
    "This needs immediate intervention from the concerned authorities.",
    "Requesting prompt support and resolution.",
    "Attaching this grievance for swift departmental attention.",
    "The situation is deteriorating daily and requires prompt action."
]

def generate_complaint_sample(cat: str):
    template, base_urgency = random.choice(CATEGORY_TEMPLATES[cat])
    
    # Randomize urgency with base prior
    urgency_choices = ["Low", "Medium", "High", "Critical"]
    if cat == "Safety/Harassment":
        urgency = random.choices(["High", "Critical"], weights=[0.25, 0.75])[0]
    else:
        # Slight jitter around base_urgency
        weights = [0.1, 0.2, 0.4, 0.3] if base_urgency == "High" else (
            [0.05, 0.1, 0.25, 0.6] if base_urgency == "Critical" else (
                [0.2, 0.5, 0.25, 0.05] if base_urgency == "Medium" else [0.6, 0.3, 0.08, 0.02]
            )
        )
        urgency = random.choices(urgency_choices, weights=weights)[0]

    block = random.choice(BLOCKS)
    floor = random.choice(FLOORS)
    room = random.choice(ROOMS)
    code = random.choice(SUBJECT_CODES)
    code_2 = random.choice(SUBJECT_CODES)
    sub_name = random.choice(SUBJECT_NAMES)
    hall = random.choice(HALLS)
    bldg = random.choice(BUILDINGS)
    path = random.choice(PATHS)
    mess = random.choice(MESS_NAMES)
    route = random.choice(ROUTES)
    lab = random.choice(LABS)
    wifi = random.choice(WIFI_SSIDS)
    counter = random.randint(1, 5)

    text = template.format(
        block=block, floor=floor, room_no=room, time_period=random.choice(["24 hours", "2 days", "3 days", "this entire week"]),
        subject_code=code, subject_code_2=code_2, subject_name=sub_name, lecture_hall=hall,
        location_building=bldg, location_path=path, mess_name=mess, route_no=route,
        lab_no=lab, wifi_ssid=wifi, counter_no=counter
    )

    # Augment with random phrasing
    if random.random() > 0.4:
        text = text + " " + random.choice(PARAPHRASES)

    # Location derivation
    location = bldg if cat in ["Academic", "Infrastructure", "Administration"] else (
        block if cat == "Hostel" else (
            mess if cat == "Mess/Canteen" else (
                route if cat == "Transport" else path
            )
        )
    )

    return {
        "text": text,
        "category": cat,
        "urgency": urgency,
        "department": DEPARTMENT_MAP[cat],
        "location": location
    }

def main():
    target_per_cat = 320 # 320 * 8 = 2560 total rich records
    output_path = os.path.join(os.path.dirname(__file__), "..", "data", "campus_complaints.csv")
    os.makedirs(os.path.dirname(output_path), exist_ok=True)

    rows = []
    sample_id = 1
    for cat in CATEGORIES:
        for _ in range(target_per_cat):
            sample = generate_complaint_sample(cat)
            sample["id"] = f"CC-SYN-{sample_id:05d}"
            rows.append(sample)
            sample_id += 1

    random.shuffle(rows)

    fieldnames = ["id", "text", "category", "urgency", "department", "location"]
    with open(output_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated {len(rows)} complaint samples across {len(CATEGORIES)} categories.")
    print(f"Saved to {os.path.abspath(output_path)}")

if __name__ == "__main__":
    main()
