import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Complaint } from '../models/Complaint.js';
import { Feedback } from '../models/Feedback.js';
import { ENV } from '../config/env.js';

export const seedData = async ({ force = false } = {}) => {
  if (!force) {
    const existingUsers = await User.countDocuments();
    const existingDepartments = await Department.countDocuments();
    if (existingUsers > 0 && existingDepartments > 0) {
      console.log('[Seed] Existing data detected; skipping auto-seed.');
      return { skipped: true };
    }
  } else {
    console.log('[Seed] Clearing existing collections...');
    await User.deleteMany({});
    await Department.deleteMany({});
    await Complaint.deleteMany({});
    await Feedback.deleteMany({});
  }

  // 1. Create Departments
  console.log('[Seed] Seeding departments...');
  const departmentsData = [
    {
      name: 'Hostel Administration (Warden Office)',
      code: 'HOSTEL',
      headEmail: 'warden@campuscare.edu',
      categoriesHandled: ['Hostel'],
      description: 'Oversees student residences, room maintenance, hostel discipline, and facilities.',
      phone: '+91 44 2257 8001',
    },
    {
      name: 'Academic Section & Examination Cell',
      code: 'ACAD',
      headEmail: 'examcell@campuscare.edu',
      categoriesHandled: ['Academic'],
      description: 'Curriculum schedules, internal assessments, grade sheets, hall tickets, and lecture logistics.',
      phone: '+91 44 2257 8002',
    },
    {
      name: 'Estate & Campus Maintenance',
      code: 'ESTATE',
      headEmail: 'maintenance@campuscare.edu',
      categoriesHandled: ['Infrastructure'],
      description: 'Civil repairs, electrical works, plumbing, water treatment plants, lifts, and campus pathways.',
      phone: '+91 44 2257 8003',
    },
    {
      name: 'Mess & Food Quality Committee',
      code: 'MESS',
      headEmail: 'messhead@campuscare.edu',
      categoriesHandled: ['Mess/Canteen'],
      description: 'Hygiene inspections, food quality standards, dietary menus, and canteen operations.',
      phone: '+91 44 2257 8004',
    },
    {
      name: 'Transport Department',
      code: 'TRANS',
      headEmail: 'transport@campuscare.edu',
      categoriesHandled: ['Transport'],
      description: 'Campus shuttle buses, route timings, driver safety compliance, and fleet maintenance.',
      phone: '+91 44 2257 8005',
    },
    {
      name: 'IT Services & Network Support',
      code: 'IT',
      headEmail: 'itadmin@campuscare.edu',
      categoriesHandled: ['IT/Network'],
      description: 'Campus Wi-Fi connectivity, computer labs, firewall access, email accounts, and ERP systems.',
      phone: '+91 44 2257 8006',
    },
    {
      name: 'General Administration Office',
      code: 'ADMIN',
      headEmail: 'adminoffice@campuscare.edu',
      categoriesHandled: ['Administration'],
      description: 'Fee collection, scholarship processing, bonafide certificates, ID cards, and official paperwork.',
      phone: '+91 44 2257 8007',
    },
    {
      name: 'Internal Complaints Committee (Safety & Discipline)',
      code: 'SAFETY',
      headEmail: 'safety@campuscare.edu',
      categoriesHandled: ['Safety/Harassment'],
      description: 'Anti-ragging cell, sexual harassment grievances, emergency security response, and student discipline.',
      phone: '+91 44 2257 8008',
    },
  ];

  const departments = await Department.insertMany(departmentsData);
  console.log(`[Seed] Created ${departments.length} departments.`);

  // 2. Hash Passwords using configured cost factor
  const rounds = ENV.BCRYPT_ROUNDS;
  const adminPasswordHash = await bcrypt.hash('Admin@123', rounds);
  const staffPasswordHash = await bcrypt.hash('Staff@123', rounds);
  const studentPasswordHash = await bcrypt.hash('Student@123', rounds);

  // 3. Create Users
  console.log('[Seed] Seeding users (1 Admin, 8 Staff, 3 Students)...');
  const usersData = [
    {
      name: 'Prof. R. Narayanan (Chief Dean)',
      email: 'admin@campuscare.edu',
      role: 'admin',
      passwordHash: adminPasswordHash,
      isActive: true,
    },
    {
      name: 'Dr. K. Senthil (Chief Warden)',
      email: 'warden@campuscare.edu',
      role: 'staff',
      department: 'Hostel Administration (Warden Office)',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Prof. Malathi Devi (Exam Controller)',
      email: 'examcell@campuscare.edu',
      role: 'staff',
      department: 'Academic Section & Examination Cell',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Er. Rajesh Kumar (Estate Officer)',
      email: 'maintenance@campuscare.edu',
      role: 'staff',
      department: 'Estate & Campus Maintenance',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Mrs. Jayalakshmi (Mess Supervisor)',
      email: 'messhead@campuscare.edu',
      role: 'staff',
      department: 'Mess & Food Quality Committee',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Mr. V. Sundaram (Transport Manager)',
      email: 'transport@campuscare.edu',
      role: 'staff',
      department: 'Transport Department',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Anand Mohan (IT Network Lead)',
      email: 'itadmin@campuscare.edu',
      role: 'staff',
      department: 'IT Services & Network Support',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Ms. Geetha Krishnan (Registrar Desk)',
      email: 'adminoffice@campuscare.edu',
      role: 'staff',
      department: 'General Administration Office',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Dr. Vasudevan (Discipline & Anti-Ragging Chair)',
      email: 'safety@campuscare.edu',
      role: 'staff',
      department: 'Internal Complaints Committee (Safety & Discipline)',
      passwordHash: staffPasswordHash,
      isActive: true,
    },
    {
      name: 'Dharshan S',
      email: 'dharshan@student.edu',
      rollNumber: '22CS042',
      role: 'student',
      year: '4th Year B.Tech CSE',
      passwordHash: studentPasswordHash,
      isActive: true,
    },
    {
      name: 'Karthik R',
      email: 'karthik@student.edu',
      rollNumber: '22CS058',
      role: 'student',
      year: '4th Year B.Tech CSE',
      passwordHash: studentPasswordHash,
      isActive: true,
    },
    {
      name: 'Ananya Sharma',
      email: 'ananya@student.edu',
      rollNumber: '22IT015',
      role: 'student',
      year: '3rd Year B.Tech IT',
      passwordHash: studentPasswordHash,
      isActive: true,
    },
  ];

  const users = await User.insertMany(usersData);
  console.log(`[Seed] Created ${users.length} users.`);

  const studentUsers = users.filter((u) => u.role === 'student');
  const staffUsers = users.filter((u) => u.role === 'staff');

  // 4. Seed 40 Demo Complaints across 8 categories and 4 urgencies
  console.log('[Seed] Seeding 40 complaints with realistic classification metadata...');

  const demoSamples = [
    {
      title: 'Severe water supply cut in Kaveri Hostel 3rd floor',
      desc: 'The water supply in Kaveri Hostel 3rd floor has been completely cut off for the last 2 days. Students cannot use restrooms or wash basins.',
      cat: 'Hostel', urg: 'High', dept: 'Hostel Administration (Warden Office)', status: 'in_progress', conf: 0.96, loc: 'Kaveri Hostel Block C',
    },
    {
      title: 'Electrical sparks from power board in Room 214',
      desc: 'Electrical spark and burning plastic smell coming from the switchboard in room 214, Godavari Hostel. High electrocution hazard requiring emergency electrician.',
      cat: 'Hostel', urg: 'Critical', dept: 'Hostel Administration (Warden Office)', status: 'assigned', conf: 0.98, loc: 'Godavari Hostel',
    },
    {
      title: 'Ceiling fan makes loud grinding noise',
      desc: 'Room 105 ceiling fan rotates very slowly and makes a loud squeaking sound throughout the night.',
      cat: 'Hostel', urg: 'Low', dept: 'Hostel Administration (Warden Office)', status: 'resolved', conf: 0.92, loc: 'Ganga Block',
    },
    {
      title: 'Washing machines out of order in laundry room',
      desc: 'Both washing machines in the second floor laundry room have broken drainage pipes and flood the floor.',
      cat: 'Hostel', urg: 'Medium', dept: 'Hostel Administration (Warden Office)', status: 'submitted', conf: 0.89, loc: 'Yamuna Block Laundry',
    },
    {
      title: 'Elevator stuck between 3rd and 4th floors with students',
      desc: 'Emergency: Elevator in Ganga Block stopped abruptly between floors 3 and 4 with three students trapped inside.',
      cat: 'Hostel', urg: 'Critical', dept: 'Hostel Administration (Warden Office)', status: 'in_progress', conf: 0.99, loc: 'Ganga Block Elevator',
    },
    {
      title: 'Mid-term internal marks not reflected on portal',
      desc: 'Discrepancy in the mid-term grade sheet for CS301 Operating Systems. Internal assignment marks submitted on time are showing zero.',
      cat: 'Academic', urg: 'Medium', dept: 'Academic Section & Examination Cell', status: 'in_progress', conf: 0.94, loc: 'Academic Section',
    },
    {
      title: 'Overlap in end-semester exam timetable',
      desc: 'Exam timetable has overlapping time slots for two core subjects: CS402 Machine Learning and IT305 Database Systems on Monday morning.',
      cat: 'Academic', urg: 'Critical', dept: 'Academic Section & Examination Cell', status: 'assigned', conf: 0.97, loc: 'Examination Cell',
    },
    {
      title: 'Classroom projector flickering in LH-101',
      desc: 'The overhead digital projector in lecture hall 101 flickers intermittently and shows distorted color bands during class lectures.',
      cat: 'Academic', urg: 'Low', dept: 'Academic Section & Examination Cell', status: 'resolved', conf: 0.88, loc: 'LH-101 Main Block',
    },
    {
      title: 'Professor absent for 5 consecutive classes without notice',
      desc: 'The designated instructor for Compiler Design has missed five consecutive classes without prior notification or substitute arrangements.',
      cat: 'Academic', urg: 'High', dept: 'Academic Section & Examination Cell', status: 'submitted', conf: 0.91, loc: 'CSE Department',
    },
    {
      title: 'Hall ticket generation failed with payment error',
      desc: 'The ERP examination portal shows payment pending error even after transaction completion, blocking hall ticket download.',
      cat: 'Academic', urg: 'High', dept: 'Academic Section & Examination Cell', status: 'in_progress', conf: 0.93, loc: 'Exam Portal',
    },
    {
      title: 'Exposed high voltage wire near Sports Complex',
      desc: 'Exposed live electrical cables hanging from the lamppost near Sports Complex road. Severe danger of electrocution during rainy weather!',
      cat: 'Infrastructure', urg: 'Critical', dept: 'Estate & Campus Maintenance', status: 'assigned', conf: 0.99, loc: 'Sports Complex Lamppost 12',
    },
    {
      title: 'Drinking water dispenser discharging dirty brown water',
      desc: 'Water cooler on the second floor of Science Block is dispensing muddy discolored water with a foul odor.',
      cat: 'Infrastructure', urg: 'Critical', dept: 'Estate & Campus Maintenance', status: 'in_progress', conf: 0.95, loc: 'Science Block 2nd Floor',
    },
    {
      title: 'Main pipeline burst flooding pathway',
      desc: 'Major water pipe burst near Central Library entrance creating deep puddles and slippery walking conditions.',
      cat: 'Infrastructure', urg: 'High', dept: 'Estate & Campus Maintenance', status: 'resolved', conf: 0.93, loc: 'Central Library Walkway',
    },
    {
      title: 'Central library air conditioning failure',
      desc: 'The central AC system on the 2nd floor library reading zone has been turned off for 3 days causing excessive heat.',
      cat: 'Infrastructure', urg: 'Medium', dept: 'Estate & Campus Maintenance', status: 'submitted', conf: 0.87, loc: 'Library 2nd Floor',
    },
    {
      title: 'Broken desk benches in LH-204',
      desc: 'Three wooden desk benches have broken support brackets and sharp protruding nails in classroom LH-204.',
      cat: 'Infrastructure', urg: 'Low', dept: 'Estate & Campus Maintenance', status: 'closed', conf: 0.90, loc: 'LH-204',
    },
    {
      title: 'Dead insect found in dining hall lunch meal',
      desc: 'Dead cockroach discovered inside the vegetable sambar served during afternoon lunch at Annapurna Dining Hall!',
      cat: 'Mess/Canteen', urg: 'Critical', dept: 'Mess & Food Quality Committee', status: 'assigned', conf: 0.98, loc: 'Annapurna Dining Hall',
    },
    {
      title: 'Multiple students suffering stomach infection after dinner',
      desc: 'At least six hostel residents developed acute food poisoning symptoms after eating paneer curry at South Campus Canteen last night.',
      cat: 'Mess/Canteen', urg: 'Critical', dept: 'Mess & Food Quality Committee', status: 'in_progress', conf: 0.99, loc: 'South Campus Canteen',
    },
    {
      title: 'Mess ran out of food early during dinner',
      desc: 'The mess counter ran out of rice and chapatis at 8:40 PM, leaving over 40 students with no dinner options.',
      cat: 'Mess/Canteen', urg: 'High', dept: 'Mess & Food Quality Committee', status: 'resolved', conf: 0.92, loc: 'Central Boys Mess',
    },
    {
      title: 'Kitchen staff not wearing hairnets or gloves',
      desc: 'Food handlers in the snack cafeteria were seen handling cooked samosas with bare unwashed hands without hairnets.',
      cat: 'Mess/Canteen', urg: 'Medium', dept: 'Mess & Food Quality Committee', status: 'submitted', conf: 0.86, loc: 'Campus Food Court',
    },
    {
      title: 'Packaged juices sold above MRP',
      desc: 'Canteen shop vendor is charging Rs 10 extra above the printed MRP for bottled beverages and tetra pack juices.',
      cat: 'Mess/Canteen', urg: 'Low', dept: 'Mess & Food Quality Committee', status: 'closed', conf: 0.84, loc: 'Cafeteria Kiosk',
    },
    {
      title: 'Bus driver rash driving and overspeeding on campus avenue',
      desc: 'Campus shuttle bus driver on Route 3 was driving rashly, speeding over 60 km/h and nearly hit pedestrians on the internal crossing.',
      cat: 'Transport', urg: 'Critical', dept: 'Transport Department', status: 'in_progress', conf: 0.97, loc: 'Main Boulevard Road',
    },
    {
      title: 'Bus brakes squeaking loudly with delayed stopping',
      desc: 'Shuttle bus 7 brakes are making severe screeching sounds and having delayed stopping distance on slopes.',
      cat: 'Transport', urg: 'Critical', dept: 'Transport Department', status: 'assigned', conf: 0.96, loc: 'Campus Bus Stand',
    },
    {
      title: 'Morning shuttle bus failed to arrive stranded students',
      desc: 'Route 12 college bus did not arrive at the stop this morning, causing 45 day scholars to miss first period exams.',
      cat: 'Transport', urg: 'High', dept: 'Transport Department', status: 'resolved', conf: 0.92, loc: 'Route 12 City Junction',
    },
    {
      title: 'Severe overcrowding in 4:30 PM departure bus',
      desc: 'More than 75 students packed into a 40-seater bus causing suffocating conditions with students standing near the door.',
      cat: 'Transport', urg: 'Medium', dept: 'Transport Department', status: 'submitted', conf: 0.88, loc: 'Gate 2 Bus Bay',
    },
    {
      title: 'Digital timetable display board turned off',
      desc: 'Electronic bus schedule indicator screen at the main bus shelter has been blank for the past week.',
      cat: 'Transport', urg: 'Low', dept: 'Transport Department', status: 'closed', conf: 0.81, loc: 'Main Gate Terminal',
    },
    {
      title: 'ERP registration portal crashed on course deadline',
      desc: 'Student course registration server is throwing 500 Internal Server Error with registration closing tonight at midnight.',
      cat: 'IT/Network', urg: 'Critical', dept: 'IT Services & Network Support', status: 'assigned', conf: 0.98, loc: 'ERP Cloud Cluster',
    },
    {
      title: 'Campus Wi-Fi completely down across Kaveri Hostel',
      desc: 'The entire Kaveri Hostel block has had no Wi-Fi access for the past 24 hours. SSIDs are broadcasting but no internet gateway response.',
      cat: 'IT/Network', urg: 'High', dept: 'IT Services & Network Support', status: 'in_progress', conf: 0.95, loc: 'Kaveri Hostel IT Rack',
    },
    {
      title: 'Ethernet cables disconnected in Computer Lab 3',
      desc: 'Computer Lab 3 has 15 desktop machines disconnected from the LAN network before the scheduled coding contest.',
      cat: 'IT/Network', urg: 'High', dept: 'IT Services & Network Support', status: 'resolved', conf: 0.91, loc: 'Lab 3 CS Building',
    },
    {
      title: 'Academic IEEE papers blocked by firewall',
      desc: 'The campus firewall rule is blocking access to research portals including IEEE Xplore, ACM Digital Library, and arXiv.',
      cat: 'IT/Network', urg: 'Medium', dept: 'IT Services & Network Support', status: 'submitted', conf: 0.89, loc: 'Campus Firewall Policy',
    },
    {
      title: 'Antivirus expired notification on lab systems',
      desc: 'All computers in CAD Lab 1 are displaying pop-ups stating the antivirus security definitions expired last month.',
      cat: 'IT/Network', urg: 'Low', dept: 'IT Services & Network Support', status: 'closed', conf: 0.82, loc: 'CAD Lab 1',
    },
    {
      title: 'Discrepancy in attendance calculation blocking exam admit',
      desc: 'Admin records erroneously show attendance as 68% instead of the verified 82%, barring the student from writing semester finals tomorrow.',
      cat: 'Administration', urg: 'Critical', dept: 'General Administration Office', status: 'in_progress', conf: 0.94, loc: 'Academic Section Desk',
    },
    {
      title: 'State scholarship disbursement documents stalled',
      desc: 'Scholarship verification forms submitted 2 months ago have not been counter-signed by accounts, risking fund cancellation.',
      cat: 'Administration', urg: 'High', dept: 'General Administration Office', status: 'assigned', conf: 0.91, loc: 'Accounts Counter 3',
    },
    {
      title: 'Urgent bonafide certificate required for passport',
      desc: 'Bonafide certificate application submitted last week has not been issued despite passport verification appointment tomorrow.',
      cat: 'Administration', urg: 'High', dept: 'General Administration Office', status: 'resolved', conf: 0.90, loc: 'Admin Counter 1',
    },
    {
      title: 'Fee payment receipt not updated on online profile',
      desc: 'Tuition fees paid via NEFT 5 days ago still reflect as unpaid on the online student fee portal.',
      cat: 'Administration', urg: 'Medium', dept: 'General Administration Office', status: 'submitted', conf: 0.87, loc: 'Finance Desk',
    },
    {
      title: 'Delay in printing duplicate student ID card',
      desc: 'Application for replacement of lost identity card submitted 3 weeks ago has not yet been processed.',
      cat: 'Administration', urg: 'Low', dept: 'General Administration Office', status: 'closed', conf: 0.83, loc: 'ID Card Cell',
    },
    {
      title: 'Intimidation and ragging of juniors near hostel gate',
      desc: 'Emergency report: A senior group is harassing and intimidating first-year junior students outside the hostel gate after 10 PM.',
      cat: 'Safety/Harassment', urg: 'Critical', dept: 'Internal Complaints Committee (Safety & Discipline)', status: 'assigned', conf: 0.99, loc: 'Hostel Outer Gate',
    },
    {
      title: 'Stalker following female student from library walkway',
      desc: 'An unidentified person was following a female student along the poorly lit path from Central Library to girls hostel late evening.',
      cat: 'Safety/Harassment', urg: 'Critical', dept: 'Internal Complaints Committee (Safety & Discipline)', status: 'in_progress', conf: 0.99, loc: 'North Perimeter Road',
    },
    {
      title: 'CCTV surveillance cameras non-operational along dark path',
      desc: 'CCTV cameras mounted near the North Boundary wall are powered off and non-operational, leaving a major blind spot.',
      cat: 'Safety/Harassment', urg: 'High', dept: 'Internal Complaints Committee (Safety & Discipline)', status: 'resolved', conf: 0.92, loc: 'North Boundary Wall',
    },
    {
      title: 'Ambiguous noise and sound issue near block quadrangle',
      desc: 'There are strange repetitive buzzing noises heard near the corner bushes. Not sure if it is an electrical wire, generator, or insect hive.',
      cat: 'Infrastructure', urg: 'Medium', dept: 'Estate & Campus Maintenance', status: 'needs_review', conf: 0.52, loc: 'Quadrangle',
    },
    {
      title: 'Strange smell and confusion in corridor area',
      desc: 'Unusual damp odor and chemical scent noticed near the stairwell. Need someone to check whether it is cleaning chemical or pipe gas.',
      cat: 'Hostel', urg: 'High', dept: 'Hostel Administration (Warden Office)', status: 'needs_review', conf: 0.54, loc: 'Block B Stairwell',
    },
  ];

  const complaintDocs = demoSamples.map((item, i) => {
    const student = studentUsers[i % studentUsers.length];
    const ticketId = `CC-2026-${String(i + 1).padStart(5, '0')}`;
    const isAnonymous = i % 4 === 0;

    return {
      ticketId,
      title: item.title,
      description: item.desc,
      student: student._id,
      isAnonymous,
      location: item.loc,
      prediction: {
        category: item.cat,
        urgency: item.urg,
        department: item.dept,
        confidence: item.conf,
        modelUsed: 'svm',
        probabilities: { [item.cat]: item.conf },
        urgencyProbabilities: { [item.urg]: item.conf },
        safetyEscalation: item.cat === 'Safety/Harassment' || item.urg === 'Critical',
      },
      final: {
        category: item.cat,
        urgency: item.urg,
        department: item.dept,
      },
      status: item.status,
      statusHistory: [
        {
          status: 'submitted',
          by: student._id,
          note: 'Complaint submitted by student',
          at: new Date(Date.now() - (40 - i) * 3600000 * 4),
        },
        ...(item.status !== 'submitted'
          ? [
              {
                status: item.status,
                by: staffUsers[i % staffUsers.length]._id,
                note: `Dispatched and updated to ${item.status}`,
                at: new Date(Date.now() - (40 - i) * 3600000 * 2),
              },
            ]
          : []),
      ],
      remarks:
        item.status === 'in_progress' || item.status === 'resolved'
          ? [
              {
                by: staffUsers[i % staffUsers.length]._id,
                role: 'staff',
                text: 'Our team has inspected the issue on-site and action has been initiated.',
                at: new Date(Date.now() - (40 - i) * 3600000),
              },
            ]
          : [],
      createdAt: new Date(Date.now() - (40 - i) * 3600000 * 6),
    };
  });

  const insertedComplaints = await Complaint.insertMany(complaintDocs);
  console.log(`[Seed] Seeded ${insertedComplaints.length} demo complaints successfully!`);
  return { skipped: false, users: users.length, departments: departments.length, complaints: insertedComplaints.length };
};
