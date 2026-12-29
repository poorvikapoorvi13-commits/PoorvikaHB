import { db } from './db.ts';

export function seedDatabase(): void {
  const skillCount = (db.prepare(`SELECT COUNT(*) AS count FROM skills`).get() as { count: number }).count;
  if (skillCount === 0) {
    const insertSkill = db.prepare(`
      INSERT INTO skills (
        slug, name_en, name_kn, description_en, description_kn,
        eligibility_en, eligibility_kn, level, duration_en, duration_kn,
        skills_gained_en, skills_gained_kn, career_paths_en, career_paths_kn,
        image_key, is_sample_duration
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const skills = [
      [
        'computer-basics',
        'Computer Basics',
        'ಕಂಪ್ಯೂಟರ್ ಮೂಲಭೂತ ಅಂಶಗಳು',
        'Practical foundation in desktop operations, Kannada & English typing, spreadsheets, digital documentation, and safe internet services for rural youth and beginners.',
        'ಗ್ರಾಮೀಣ ಯುವಕರು ಮತ್ತು ಆರಂಭಿಕರಿಗಾಗಿ ಡೆಸ್ಕ್‌ಟಾಪ್ ಬಳಕೆ, ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಟೈಪಿಂಗ್, ಸ್ಪ್ರೆಡ್‌ಶೀಟ್, ಡಿಜಿಟಲ್ ದಾಖಲಾತಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಇಂಟರ್ನೆಟ್ ಸೇವೆಗಳ ಪ್ರಾಯೋಗಿಕ ತರಬೇತಿ.',
        '8th Pass or above; open to students, farmers, and homemakers.',
        '8ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ ಅಥವಾ ಮೇಲ್ಪಟ್ಟವರು; ವಿದ್ಯಾರ್ಥಿಗಳು, ರೈತರು ಮತ್ತು ಗೃಹಿಣಿಯರಿಗೆ ಮುಕ್ತ.',
        'Beginner',
        '6–8 Weeks (Illustrative Duration)',
        '6–8 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Operating System & File Management', 'Word Processing & Spreadsheets', 'Online Government Portal Navigation', 'Digital Payments & Cyber Safety']),
        JSON.stringify(['ಕಂಪ್ಯೂಟರ್ ಮತ್ತು ಫೈಲ್ ನಿರ್ವಹಣೆ', 'ವರ್ಡ್ ಪ್ರೊಸೆಸಿಂಗ್ ಮತ್ತು ಎಕ್ಸೆಲ್', 'ಆನ್‌ಲೈನ್ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್ ಬಳಕೆ', 'ಡಿಜಿಟಲ್ ಪಾವತಿ ಮತ್ತು ಸೈಬರ್ ಸುರಕ್ಷತೆ']),
        'Gram Panchayat Data Operator, CSC Assistant, Office Clerk',
        'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಡೇಟಾ ಆಪರೇಟರ್, ಸಿಎಸ್‌ಸಿ ಸಹಾಯಕ, ಕಚೇರಿ ಗುಮಾಸ್ತ',
        'digital',
        1,
      ],
      [
        'tailoring-fashion',
        'Tailoring and Fashion Designing',
        'ಟೈಲರಿಂಗ್ ಮತ್ತು ಫ್ಯಾಷನ್ ವಿನ್ಯಾಸ',
        'Hands-on garment construction, pattern drafting, blouse and uniform stitching, machine maintenance, and home-boutique entrepreneurship for rural women and artisans.',
        'ಗ್ರಾಮೀಣ ಮಹಿಳೆಯರು ಮತ್ತು ಕುಶಲಕರ್ಮಿಗಳಿಗಾಗಿ ಬಟ್ಟೆ ಹೊಲಿಗೆ, ಪ್ಯಾಟರ್ನ್ ರಚನೆ, ಬ್ಲೌಸ್ ಮತ್ತು ಸಮವಸ್ತ್ರ ಹೊಲಿಗೆ, ಯಂತ್ರ ನಿರ್ವಹಣೆ ಹಾಗೂ ಸ್ವಯಂ ಬುಟಿಕ್ ಉದ್ಯಮಶೀಲತೆ ತರಬೇತಿ.',
        'Basic literacy; open to women, youth, and self-help group members.',
        'ಮೂಲ ಸಾಕ್ಷರತೆ; ಮಹಿಳೆಯರು, ಯುವಕರು ಮತ್ತು ಸ್ವಸಹಾಯ ಸಂಘದ ಸದಸ್ಯರಿಗೆ ಮುಕ್ತ.',
        'Beginner to Intermediate',
        '8–12 Weeks (Illustrative Duration)',
        '8–12 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Measurement & Pattern Drafting', 'Sewing Machine Operation & Care', 'Traditional & Uniform Tailoring', 'Order Costing & Boutique Setup']),
        JSON.stringify(['ಅಳತೆ ಮತ್ತು ಪ್ಯಾಟರ್ನ್ ತಯಾರಿಕೆ', 'ಹೊಲಿಗೆ ಯಂತ್ರ ಚಾಲನೆ ಮತ್ತು ನಿರ್ವಹಣೆ', 'ಸಾಂಪ್ರದಾಯಿಕ ಮತ್ತು ಸಮವಸ್ತ್ರ ಹೊಲಿಗೆ', 'ದರ ನಿಗದಿ ಮತ್ತು ಸ್ವಂತ ಟೈಲರಿಂಗ್ ಘಟಕ']),
        'Self-Employed Tailor, Garment Unit Supervisor, Boutique Owner',
        'ಸ್ವಯಂ ಉದ್ಯೋಗಿ ಟೈಲರ್, ಗಾರ್ಮೆಂಟ್ ಘಟಕ ಮೇಲ್ವಿಚಾರಕ, ಬುಟಿಕ್ ಮಾಲೀಕರು',
        'tailoring',
        1,
      ],
      [
        'agriculture-modern-farming',
        'Agriculture and Modern Farming',
        'ಕೃಷಿ ಮತ್ತು ಆಧುನಿಕ ಬೇಸಾಯ',
        'Scientific cultivation techniques tailored to Hassan and Arsikere coconut, ragi, and horticulture belts—covering soil testing, drip irrigation, organic inputs, and e-NAM market linkage.',
        'ಹಾಸನ ಮತ್ತು ಅರಸೀಕೆರೆ ಪ್ರದೇಶದ ತೆಂಗು, ರಾಗಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತವಾದ ಮಣ್ಣು ಪರೀಕ್ಷೆ, ಹನಿ ನೀರಾವರಿ, ಸಾವಯವ ಕೃಷಿ ಮತ್ತು ಇ-ನಾಮ್ ಮಾರುಕಟ್ಟೆ ಸಂಪರ್ಕ ತರಬೇತಿ.',
        'Active farmers, rural youth, and agricultural household members.',
        'ರೈತರು, ಗ್ರಾಮೀಣ ಯುವಕರು ಮತ್ತು ಕೃಷಿ ಕುಟುಂಬದ ಸದಸ್ಯರು.',
        'Beginner to Intermediate',
        '4–6 Weeks (Illustrative Duration)',
        '4–6 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Soil Health & Nutrient Planning', 'Drip & Micro-Irrigation Setup', 'Integrated Pest Management', 'Agri-Produce Grading & Digital Mandi Access']),
        JSON.stringify(['ಮಣ್ಣಿನ ಆರೋಗ್ಯ ಮತ್ತು ಪೋಷಕಾಂಶ ಯೋಜನೆ', 'ಹನಿ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆ', 'ಸಮಗ್ರ ಕೀಟ ನಿರ್ವಹಣೆ', 'ಬೆಳೆ ವರ್ಗೀಕರಣ ಮತ್ತು ಡಿಜಿಟಲ್ ಮಾರುಕಟ್ಟೆ']),
        'Progressive Agri-Entrepreneur, FPO Coordinator, Nursery Operator',
        'ಆಧುನಿಕ ಕೃಷಿ ಉದ್ಯಮಿ, ಎಫ್‌ಪಿಒ ಸಂಯೋಜಕ, ನರ್ಸರಿ ನಿರ್ವಾಹಕ',
        'agriculture',
        1,
      ],
      [
        'digital-marketing',
        'Digital Marketing',
        'ಡಿಜಿಟಲ್ ಮಾರ್ಕೆಟಿಂಗ್',
        'Learn how local shops, SHG products, coconut-oil units, and rural entrepreneurs reach regional customers using WhatsApp Business, social media, and local search profiles.',
        'ಸ್ಥಳೀಯ ಅಂಗಡಿಗಳು, ಸ್ವಸಹಾಯ ಸಂಘದ ಉತ್ಪನ್ನಗಳು ಮತ್ತು ಗ್ರಾಮೀಣ ಉದ್ಯಮಿಗಳು ವಾಟ್ಸಾಪ್ ಬಿಸಿನೆಸ್, ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ಮತ್ತು ಆನ್‌ಲೈನ್ ಮೂಲಕ ಗ್ರಾಹಕರನ್ನು ತಲುಪುವ ತರಬೇತಿ.',
        '10th Pass with basic smartphone and internet familiarity.',
        '10ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ ಮತ್ತು ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ಹಾಗೂ ಇಂಟರ್ನೆಟ್ ಬಳಕೆಯ ಜ್ಞಾನ.',
        'Intermediate',
        '6 Weeks (Illustrative Duration)',
        '6 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['WhatsApp Business & Product Catalogs', 'Social Media Content Creation', 'Local Business Profile Optimization', 'Customer Inquiry & Order Tracking']),
        JSON.stringify(['ವಾಟ್ಸಾಪ್ ಬಿಸಿನೆಸ್ ಮತ್ತು ಉತ್ಪನ್ನ ಕ್ಯಾಟಲಾಗ್', 'ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ವಿಷಯ ರಚನೆ', 'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ನಿರ್ವಹಣೆ', 'ಗ್ರಾಹಕ ವಿಚಾರಣೆ ಮತ್ತು ಆರ್ಡರ್ ನಿರ್ವಹಣೆ']),
        'Local Business Promoter, Social Media Assistant, E-Commerce Seller',
        'ಸ್ಥಳೀಯ ವ್ಯಾಪಾರ ಪ್ರಚಾರಕ, ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ಸಹಾಯಕ, ಇ-ಕಾಮರ್ಸ್ ಮಾರಾಟಗಾರ',
        'marketing',
        1,
      ],
      [
        'computer-programming',
        'Computer Programming',
        'ಕಂಪ್ಯೂಟರ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್',
        'Structured introduction to computational thinking, Python fundamentals, HTML/CSS web building, and problem solving for college students and aspiring software technicians.',
        'ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ತಂತ್ರಜ್ಞಾನ ಆಸಕ್ತರಿಗಾಗಿ ತಾರ್ಕಿಕ ಚಿಂತನೆ, ಪೈಥಾನ್ ಮೂಲಭೂತ ಅಂಶಗಳು ಮತ್ತು ವೆಬ್ ಪುಟ ರಚನೆಯ ವ್ಯವಸ್ಥಿತ ತರಬೇತಿ.',
        '10th/12th Pass or college students with basic computer familiarity.',
        '10ನೇ/12ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ ಅಥವಾ ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನವಿರುವ ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿಗಳು.',
        'Intermediate',
        '10–12 Weeks (Illustrative Duration)',
        '10–12 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Programming Logic & Flowcharts', 'Python Basics & Scripting', 'HTML & CSS Web Page Structure', 'Project Debugging & Portfolio Building']),
        JSON.stringify(['ಪ್ರೋಗ್ರಾಮಿಂಗ್ ತರ್ಕ ಮತ್ತು ಫ್ಲೋಚಾರ್ಟ್', 'ಪೈಥಾನ್ ಮೂಲಭೂತ ಕೋಡಿಂಗ್', 'ಎಚ್‌ಟಿಎಂಎಲ್ ಮತ್ತು ಸಿಎಸ್‌ಎಸ್ ವೆಬ್ ರಚನೆ', 'ಪ್ರಾಜೆಕ್ಟ್ ದೋಷ ನಿವಾರಣೆ']),
        'Junior Web Developer, IT Support Trainee, Software Intern',
        'ಜೂನಿಯರ್ ವೆಬ್ ಡೆವಲಪರ್, ಐಟಿ ಸಪೋರ್ಟ್ ಟ್ರೈನಿ, ಸಾಫ್ಟ್‌ವೇರ್ ಇಂಟರ್ನ್',
        'programming',
        1,
      ],
      [
        'communication-skills',
        'Communication Skills',
        'ಸಂವಹನ ಕೌಶಲ್ಯಗಳು',
        'Confidence building in spoken English and formal Kannada, interview readiness, customer service etiquette, and workplace teamwork for first-time job seekers.',
        'ಮೊದಲ ಬಾರಿಗೆ ಉದ್ಯೋಗ ಹುಡುಕುವವರಿಗಾಗಿ ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ ಸಂವಹನ, ಸಂದರ್ಶನ ಸಿದ್ಧತೆ, ಗ್ರಾಹಕ ಸೇವೆ ಮತ್ತು ಕಚೇರಿ ಸಹಯೋಗದ ಆತ್ಮವಿಶ್ವಾಸ ತರಬೇತಿ.',
        'Open to all students, youth, and job seekers.',
        'ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳು, ಯುವಕರು ಮತ್ತು ಉದ್ಯೋಗಾಕಾಂಕ್ಷಿಗಳಿಗೆ ಮುಕ್ತ.',
        'Beginner',
        '4 Weeks (Illustrative Duration)',
        '4 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Spoken English & Workplace Vocabulary', 'Resume Preparation & Interview Practice', 'Customer & Telephone Etiquette', 'Teamwork & Presentation Confidence']),
        JSON.stringify(['ಮಾತನಾಡುವ ಇಂಗ್ಲಿಷ್ ಮತ್ತು ವೃತ್ತಿಪರ ಶಬ್ದಕೋಶ', 'ರೆಸ್ಯೂಮ್ ತಯಾರಿಕೆ ಮತ್ತು ಸಂದರ್ಶನ ಅಭ್ಯಾಸ', 'ಗ್ರಾಹಕ ಸೇವೆ ಮತ್ತು ದೂರವಾಣಿ ಶಿಷ್ಟಾಚಾರ', 'ತಂಡದ ಕೆಲಸ ಮತ್ತು ಪ್ರಸ್ತುತಿ ಕೌಶಲ್ಯ']),
        'Retail Executive, Front Desk Coordinator, Customer Support Representative',
        'ರಿಟೇಲ್ ಕಾರ್ಯನಿರ್ವಾಹಕ, ಫ್ರಂಟ್ ಡೆಸ್ಕ್ ಸಂಯೋಜಕ, ಗ್ರಾಹಕ ಸೇವಾ ಪ್ರತಿನಿಧಿ',
        'communication',
        1,
      ],
      [
        'entrepreneurship',
        'Entrepreneurship',
        'ಉದ್ಯಮಶೀಲತೆ',
        'Step-by-step guidance on starting micro-enterprises in rural Karnataka—covering Udyam registration, Mudra loan documentation, bookkeeping, and local market validation.',
        'ಗ್ರಾಮೀಣ ಕರ್ನಾಟಕದಲ್ಲಿ ಸಣ್ಣ ಉದ್ಯಮಗಳನ್ನು ಪ್ರಾರಂಭಿಸಲು ಉದ್ಯಮ್ ನೋಂದಣಿ, ಮುದ್ರಾ ಸಾಲದ ದಾಖಲಾತಿ, ಲೆಕ್ಕಪತ್ರ ನಿರ್ವಹಣೆ ಮತ್ತು ಸ್ಥಳೀಯ ಮಾರುಕಟ್ಟೆ ಮೌಲ್ಯಮಾಪನ ಮಾರ್ಗದರ್ಶನ.',
        '18+ years; ideal for aspiring rural entrepreneurs, SHGs, and artisans.',
        '18+ ವರ್ಷ; ಗ್ರಾಮೀಣ ಉದ್ಯಮಿಗಳು, ಸ್ವಸಹಾಯ ಸಂಘಗಳು ಮತ್ತು ಕುಶಲಕರ್ಮಿಗಳಿಗೆ ಸೂಕ್ತ.',
        'Beginner to Intermediate',
        '4–6 Weeks (Illustrative Duration)',
        '4–6 ವಾರಗಳು (ಮಾದರಿ ಅವಧಿ)',
        JSON.stringify(['Business Idea Validation & Pricing', 'Udyam MSME Registration Steps', 'Basic Cashflow & Bookkeeping', 'Bank Loan & Scheme Proposal Writing']),
        JSON.stringify(['ವ್ಯಾಪಾರ ಕಲ್ಪನೆ ಮತ್ತು ದರ ನಿಗದಿ', 'ಉದ್ಯಮ್ ಎಂಎಸ್‌ಎಂಇ ನೋಂದಣಿ ಹಂತಗಳು', 'ಮೂಲ ಲೆಕ್ಕಪತ್ರ ಮತ್ತು ನಗದು ನಿರ್ವಹಣೆ', 'ಬ್ಯಾಂಕ್ ಸಾಲ ಮತ್ತು ಯೋಜನೆ ಪ್ರಸ್ತಾವನೆ']),
        'Micro-Enterprise Owner, Dairy/Agri Processor, Village Service Provider',
        'ಸಣ್ಣ ಉದ್ಯಮ ಮಾಲೀಕರು, ಡೈರಿ/ಕೃಷಿ ಸಂಸ್ಕರಣಾ ಘಟಕ, ಗ್ರಾಮೀಣ ಸೇವಾ ಕೇಂದ್ರ',
        'entrepreneurship',
        1,
      ],
    ];

    for (const s of skills) {
      insertSkill.run(...s);
    }
  }

  const trainingCount = (db.prepare(`SELECT COUNT(*) AS count FROM training_centres`).get() as { count: number }).count;
  if (trainingCount === 0) {
    const insertTraining = db.prepare(`
      INSERT INTO training_centres (
        name_en, name_kn, courses_en, courses_kn, category,
        location_en, location_kn, contact_info, duration_en, duration_kn,
        fees_en, fees_kn, eligibility_en, eligibility_kn, verification_status, is_sample
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const centres = [
      [
        'Madalu Community Digital Literacy Hub (Sample Record)',
        'ಮಾದಲು ಸಮುದಾಯ ಡಿಜಿಟಲ್ ಸಾಕ್ಷರತಾ ಕೇಂದ್ರ (ಮಾದರಿ ದಾಖಲೆ)',
        'Computer Basics, Kannada & English Typing, Online Citizen Services',
        'ಕಂಪ್ಯೂಟರ್ ಮೂಲಭೂತ ಅಂಶಗಳು, ಕನ್ನಡ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಟೈಪಿಂಗ್, ಆನ್‌ಲೈನ್ ನಾಗರಿಕ ಸೇವೆಗಳು',
        'Computer Basics',
        'Near Gram Panchayat Road, Madalu, Arsikere Taluk, Hassan - 573117 (Sample Address)',
        'ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ರಸ್ತೆ ಹತ್ತಿರ, ಮಾದಲು, ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ - 573117 (ಮಾದರಿ ವಿಳಾಸ)',
        'Sample Contact: +91-00000-00001 (Demo Only)',
        '6 Weeks (Illustrative)',
        '6 ವಾರಗಳು (ಮಾದರಿ)',
        'Free / Subsidized under Grama Digital Initiative (Sample)',
        'ಉಚಿತ / ಸಬ್ಸಿಡಿ ಆಧಾರಿತ (ಮಾದರಿ)',
        '8th Pass and above; Residents of Madalu & nearby villages',
        '8ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರು; ಮಾದಲು ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಗ್ರಾಮಸ್ಥರು',
        'Sample / Demonstration',
        1,
      ],
      [
        'Arsikere Women Tailoring & Apparel Workshop (Sample Record)',
        'ಅರಸೀಕೆರೆ ಮಹಿಳಾ ಟೈಲರಿಂಗ್ ಮತ್ತು ಉಡುಪು ತರಬೇತಿ ಕಾರ್ಯಾಗಾರ (ಮಾದರಿ ದಾಖಲೆ)',
        'Tailoring and Fashion Designing, Garment Stitching, Boutique Management',
        'ಟೈಲರಿಂಗ್ ಮತ್ತು ಫ್ಯಾಷನ್ ವಿನ್ಯಾಸ, ಬಟ್ಟೆ ಹೊಲಿಗೆ, ಬುಟಿಕ್ ನಿರ್ವಹಣೆ',
        'Tailoring and Fashion Designing',
        'Taluk SHG Federation Complex, Arsikere Town, Hassan - 573103 (Sample Address)',
        'ತಾಲ್ಲೂಕು ಸ್ವಸಹಾಯ ಸಂಘ ಸಂಕೀರ್ಣ, ಅರಸೀಕೆರೆ ಪಟ್ಟಣ, ಹಾಸನ - 573103 (ಮಾದರಿ ವಿಳಾಸ)',
        'Sample Contact: +91-00000-00002 (Demo Only)',
        '10 Weeks (Illustrative)',
        '10 ವಾರಗಳು (ಮಾದರಿ)',
        'Nominal Fee / SHG Support Waiver (Sample)',
        'ಅಲ್ಪ ಶುಲ್ಕ / ಸ್ವಸಹಾಯ ಸಂಘದ ರಿಯಾಯಿತಿ (ಮಾದರಿ)',
        'Women & Youth (18+ years)',
        'ಮಹಿಳೆಯರು ಮತ್ತು ಯುವಕರು (18+ ವರ್ಷ)',
        'Sample / Demonstration',
        1,
      ],
      [
        'Hassan District Krishi & Horticulture Training Unit (Sample Record)',
        'ಹಾಸನ ಜಿಲ್ಲಾ ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ ತರಬೇತಿ ಘಟಕ (ಮಾದರಿ ದಾಖಲೆ)',
        'Agriculture and Modern Farming, Drip Irrigation, Coconut & Millet Value Addition',
        'ಕೃಷಿ ಮತ್ತು ಆಧುನಿಕ ಬೇಸಾಯ, ಹನಿ ನೀರಾವರಿ, ತೆಂಗು ಮತ್ತು ಸಿರಿಧಾನ್ಯ ಮೌಲ್ಯವರ್ಧನೆ',
        'Agriculture and Modern Farming',
        'Arsikere - Hassan Highway Agri Extension Block (Sample Address)',
        'ಅರಸೀಕೆರೆ - ಹಾಸನ ಹೆದ್ದಾರಿ ಕೃಷಿ ವಿಸ್ತರಣಾ ವಿಭಾಗ (ಮಾದರಿ ವಿಳಾಸ)',
        'Sample Contact: +91-00000-00003 (Demo Only)',
        '4 Weeks (Illustrative)',
        '4 ವಾರಗಳು (ಮಾದರಿ)',
        'Free for Registered Farmers (Sample)',
        'ನೋಂದಾಯಿತ ರೈತರಿಗೆ ಉಚಿತ (ಮಾದರಿ)',
        'Farmers, FPO Members, Rural Youth',
        'ರೈತರು, ಎಫ್‌ಪಿಒ ಸದಸ್ಯರು, ಗ್ರಾಮೀಣ ಯುವಕರು',
        'Sample / Demonstration',
        1,
      ],
      [
        'Skill India Digital Accredited Centre Directory (Official Portal)',
        'ಸ್ಕಿಲ್ ಇಂಡಿಯಾ ಡಿಜಿಟಲ್ ಮಾನ್ಯತೆ ಪಡೆದ ಕೇಂದ್ರಗಳ ಪಟ್ಟಿ (ಅಧಿಕೃತ ಪೋರ್ಟಲ್)',
        'PMKVY Vocational Trades, Computer Programming, Digital Marketing, Retail Communication',
        'ಪಿಎಂಕೆವಿವೈ ವೃತ್ತಿಪರ ಕೋರ್ಸ್‌ಗಳು, ಕಂಪ್ಯೂಟರ್ ಪ್ರೋಗ್ರಾಮಿಂಗ್, ಡಿಜಿಟಲ್ ಮಾರ್ಕೆಟಿಂಗ್, ಸಂವಹನ',
        'Computer Programming',
        'Search verified centres in Hassan District via skillindiadigital.gov.in',
        'skillindiadigital.gov.in ಮೂಲಕ ಹಾಸನ ಜಿಲ್ಲೆಯ ಮಾನ್ಯತೆ ಪಡೆದ ಕೇಂದ್ರಗಳನ್ನು ಹುಡುಕಿ',
        'Official Portal: https://www.skillindiadigital.gov.in/',
        'Varies by Trade (8–16 Weeks)',
        'ಕೋರ್ಸ್ ಅನುಸಾರ (8–16 ವಾರಗಳು)',
        'Government Sponsored / As per Scheme Norms',
        'ಸರ್ಕಾರಿ ಪ್ರಾಯೋಜಿತ / ಯೋಜನೆ ನಿಯಮಗಳ ಪ್ರಕಾರ',
        'As specified per NSQF job role',
        'ಎನ್‌ಎಸ್‌ಕ್ಯೂಎಫ್ ಉದ್ಯೋಗ ಪಾತ್ರದ ನಿಯಮಗಳ ಪ್ರಕಾರ',
        'Verified Official Hub',
        0,
      ],
      [
        'Arsikere Youth Entrepreneurship & Communication Wing (Sample Record)',
        'ಅರಸೀಕೆರೆ ಯುವ ಉದ್ಯಮಶೀಲತೆ ಮತ್ತು ಸಂವಹನ ವಿಭಾಗ (ಮಾದರಿ ದಾಖಲೆ)',
        'Entrepreneurship, Digital Marketing, Communication Skills',
        'ಉದ್ಯಮಶೀಲತೆ, ಡಿಜಿಟಲ್ ಮಾರ್ಕೆಟಿಂಗ್, ಸಂವಹನ ಕೌಶಲ್ಯಗಳು',
        'Entrepreneurship',
        'Near Railway Station Road, Arsikere, Hassan (Sample Address)',
        'ರೈಲ್ವೆ ನಿಲ್ದಾಣ ರಸ್ತೆ ಹತ್ತಿರ, ಅರಸೀಕೆರೆ, ಹಾಸನ (ಮಾದರಿ ವಿಳಾಸ)',
        'Sample Contact: +91-00000-00004 (Demo Only)',
        '5 Weeks (Illustrative)',
        '5 ವಾರಗಳು (ಮಾದರಿ)',
        'Free Workshop Series (Sample)',
        'ಉಚಿತ ಕಾರ್ಯಾಗಾರ ಸರಣಿ (ಮಾದರಿ)',
        '10th Pass / College Students / Aspiring Entrepreneurs',
        '10ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ / ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿಗಳು / ಉದ್ಯಮಿಗಳು',
        'Sample / Demonstration',
        1,
      ],
    ];

    for (const c of centres) {
      insertTraining.run(...c);
    }
  }

  const jobCount = (db.prepare(`SELECT COUNT(*) AS count FROM jobs`).get() as { count: number }).count;
  if (jobCount === 0) {
    const insertJob = db.prepare(`
      INSERT INTO jobs (
        title_en, title_kn, employer_en, employer_kn, category,
        location_en, location_kn, qualification_en, qualification_kn,
        eligibility_en, eligibility_kn, deadline, is_deadline_verified,
        instructions_en, instructions_kn, official_link, is_sample
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const jobs = [
      [
        'National Career Service (NCS) – Karnataka Rural & District Vacancies Portal',
        'ನ್ಯಾಷನಲ್ ಕೆರಿಯರ್ ಸರ್ವಿಸ್ (NCS) – ಕರ್ನಾಟಕ ಗ್ರಾಮೀಣ ಮತ್ತು ಜಿಲ್ಲಾ ಉದ್ಯೋಗ ಪೋರ್ಟಲ್',
        'Ministry of Labour & Employment, Govt. of India',
        'ಕಾರ್ಮಿಕ ಮತ್ತು ಉದ್ಯೋಗ ಸಚಿವಾಲಯ, ಭಾರತ ಸರ್ಕಾರ',
        'Government Jobs',
        'Hassan District & All Karnataka',
        'ಹಾಸನ ಜಿಲ್ಲೆ ಮತ್ತು ಕರ್ನಾಟಕದಾದ್ಯಂತ',
        '10th Pass / ITI / Diploma / Graduate (Varies by Notification)',
        '10ನೇ ತರಗತಿ / ಐಟಿಐ / ಡಿಪ್ಲೊಮಾ / ಪದವಿ (ಅಧಿಸೂಚನೆಯ ಪ್ರಕಾರ)',
        'Indian citizens registered on the official NCS portal matching job notification norms.',
        'ಅಧಿಕೃತ ಎನ್‌ಸಿಎಸ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿತ ಅರ್ಹ ಅಭ್ಯರ್ಥಿಗಳು.',
        null,
        0,
        'Visit NCS portal, select Karnataka -> Hassan district, and verify live openings and official deadlines directly.',
        'ಎನ್‌ಸಿಎಸ್ ಪೋರ್ಟಲ್‌ಗೆ ಭೇಟಿ ನೀಡಿ, ಕರ್ನಾಟಕ -> ಹಾಸನ ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ನೇರವಾಗಿ ಅಧಿಕೃತ ಹುದ್ದೆಗಳು ಮತ್ತು ಅಂತಿಮ ದಿನಾಂಕಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
        'https://www.ncs.gov.in/',
        0,
      ],
      [
        'Skill India Digital – Apprenticeship & Placement Opportunities',
        'ಸ್ಕಿಲ್ ಇಂಡಿಯಾ ಡಿಜಿಟಲ್ – ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್ ಮತ್ತು ಉದ್ಯೋಗಾವಕಾಶಗಳು',
        'Ministry of Skill Development & Entrepreneurship (MSDE)',
        'ಕೌಶಲ್ಯ ಅಭಿವೃದ್ಧಿ ಮತ್ತು ಉದ್ಯಮಶೀಲತೆ ಸಚಿವಾಲಯ',
        'Private Jobs',
        'Karnataka Industrial & Service Clusters (Hassan / Bengaluru)',
        'ಕರ್ನಾಟಕ ಕೈಗಾರಿಕಾ ಮತ್ತು ಸೇವಾ ವಲಯಗಳು (ಹಾಸನ / ಬೆಂಗಳೂರು)',
        '8th Pass / 10th Pass / ITI / Skill Certificate',
        '8ನೇ / 10ನೇ ತರಗತಿ / ಐಟಿಐ / ಕೌಶಲ್ಯ ಪ್ರಮಾಣಪತ್ರ',
        'Youth completing vocational or technical skill training seeking verified private sector apprenticeships.',
        'ವೃತ್ತಿಪರ ಕೌಶಲ್ಯ ತರಬೇತಿ ಪಡೆದಿರುವ ಯುವಕರು ಮತ್ತು ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್ ಆಕಾಂಕ್ಷಿಗಳು.',
        null,
        0,
        'Register using Aadhaar-verified mobile on Skill India Digital and browse verified employer apprenticeship listings.',
        'ಸ್ಕಿಲ್ ಇಂಡಿಯಾ ಡಿಜಿಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ ಮಾನ್ಯತೆ ಪಡೆದ ಖಾಸಗಿ ಕಂಪನಿಗಳ ಅಪ್ರೆಂಟಿಸ್‌ಶಿಪ್ ಅವಕಾಶಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
        'https://www.skillindiadigital.gov.in/',
        0,
      ],
      [
        'Udyam Micro-Enterprise & Self-Employment Registration Pathway',
        'ಉದ್ಯಮ್ ಸಣ್ಣ ಉದ್ಯಮ ಮತ್ತು ಸ್ವಯಂ ಉದ್ಯೋಗ ನೋಂದಣಿ ಮಾರ್ಗ',
        'Ministry of Micro, Small and Medium Enterprises (MSME)',
        'ಸೂಕ್ಷ್ಮ, ಸಣ್ಣ ಮತ್ತು ಮಧ್ಯಮ ಉದ್ಯಮಗಳ ಸಚಿವಾಲಯ',
        'Self Employment',
        'Madalu, Arsikere Taluk, Hassan (Home / Village Based)',
        'ಮಾದಲು, ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ (ಗ್ರಾಮ ಆಧಾರಿತ)',
        'No formal degree required; Tailoring, Agri-processing, or Service Skill',
        'ಪದವಿ ಕಡ್ಡಾಯವಲ್ಲ; ಟೈಲರಿಂಗ್, ಕೃಷಿ ಸಂಸ್ಕರಣೆ ಅಥವಾ ಸೇವಾ ಕೌಶಲ್ಯ',
        'Rural residents, women SHGs, and artisans starting a micro business or tailoring/agri unit.',
        'ಸಣ್ಣ ವ್ಯಾಪಾರ, ಟೈಲರಿಂಗ್ ಅಥವಾ ಕೃಷಿ ಘಟಕ ಪ್ರಾರಂಭಿಸುವ ಗ್ರಾಮೀಣ ನಿವಾಸಿಗಳು ಮತ್ತು ಮಹಿಳಾ ಸ್ವಸಹಾಯ ಸಂಘಗಳು.',
        null,
        0,
        'Complete free online Udyam Registration to unlock bank credit priority, Mudra eligibility, and local tender access.',
        'ಬ್ಯಾಂಕ್ ಸಾಲ ಮತ್ತು ಮುದ್ರಾ ಯೋಜನೆ ಸೌಲಭ್ಯ ಪಡೆಯಲು ಅಧಿಕೃತ ಉದ್ಯಮ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಿ.',
        'https://udyamregistration.gov.in/',
        0,
      ],
      [
        'Village Digital Documentation & CSC Support Trainee (Sample Local Listing)',
        'ಗ್ರಾಮ ಡಿಜಿಟಲ್ ದಾಖಲಾತಿ ಮತ್ತು ಸಿಎಸ್‌ಸಿ ಸಹಾಯಕ ಟ್ರೈನಿ (ಮಾದರಿ ಸ್ಥಳೀಯ ಹುದ್ದೆ)',
        'Madalu Community Service Cooperative (Sample Demonstration)',
        'ಮಾದಲು ಸಮುದಾಯ ಸೇವಾ ಸಹಕಾರ ಸಂಘ (ಮಾದರಿ ಪ್ರದರ್ಶನ)',
        'Local Employment',
        'Madalu & Arsikere Taluk, Hassan - 573117',
        'ಮಾದಲು ಮತ್ತು ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ - 573117',
        '12th Pass with Computer Basics & Kannada Typing',
        '12ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ, ಕಂಪ್ಯೂಟರ್ ಜ್ಞಾನ ಮತ್ತು ಕನ್ನಡ ಟೈಪಿಂಗ್',
        'Demonstration record illustrating local rural office support roles. Verify real openings via NCS.',
        'ಸ್ಥಳೀಯ ಗ್ರಾಮೀಣ ಕಚೇರಿ ಸಹಾಯಕ ಹುದ್ದೆಗಳ ಮಾದರಿ ದಾಖಲೆ. ನಿಜವಾದ ಹುದ್ದೆಗಳಿಗಾಗಿ ಎನ್‌ಸಿಎಸ್ ಪರಿಶೀಲಿಸಿ.',
        null,
        0,
        'This is an illustrative local listing. Use National Career Service (NCS) to search verified active local employers.',
        'ಇದು ಮಾದರಿ ಸ್ಥಳೀಯ ಹುದ್ದೆಯಾಗಿದೆ. ದೃಢೀಕೃತ ಸ್ಥಳೀಯ ಉದ್ಯೋಗಗಳಿಗಾಗಿ ರಾಷ್ಟ್ರೀಯ ವೃತ್ತಿ ಸೇವೆ (NCS) ಪೋರ್ಟಲ್ ಬಳಸಿ.',
        'https://www.ncs.gov.in/',
        1,
      ],
      [
        'Agri-Input & Coconut Grading Assistant (Sample Local Listing)',
        'ಕೃಷಿ ಪರಿಕರ ಮತ್ತು ತೆಂಗು ವರ್ಗೀಕರಣ ಸಹಾಯಕ (ಮಾದರಿ ಸ್ಥಳೀಯ ಹುದ್ದೆ)',
        'Arsikere Farmers Producer Organization Model (Sample Demonstration)',
        'ಅರಸೀಕೆರೆ ರೈತ ಉತ್ಪಾದಕ ಸಂಘ ಮಾದರಿ (ಮಾದರಿ ಪ್ರದರ್ಶನ)',
        'Local Employment',
        'Arsikere Taluk, Hassan District - 573103',
        'ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ ಜಿಲ್ಲೆ - 573103',
        '10th Pass / Agriculture Training',
        '10ನೇ ತರಗತಿ ಉತ್ತೀರ್ಣ / ಕೃಷಿ ತರಬೇತಿ',
        'Demonstration record showing rural agri-cooperative opportunities in the Arsikere coconut belt.',
        'ಅರಸೀಕೆರೆ ತೆಂಗು ಬೆಳೆ ವಲಯದ ಕೃಷಿ ಸಹಕಾರಿ ಅವಕಾಶಗಳನ್ನು ತೋರಿಸುವ ಮಾದರಿ ದಾಖಲೆ.',
        null,
        0,
        'This is a demonstration record for portal preview. Check active rural cooperative openings through NCS.',
        'ಇದು ಪೋರ್ಟಲ್ ಪ್ರದರ್ಶನಕ್ಕಾಗಿ ಇರುವ ಮಾದರಿ ದಾಖಲೆಯಾಗಿದೆ. ಸಕ್ರಿಯ ಹುದ್ದೆಗಳಿಗಾಗಿ ಎನ್‌ಸಿಎಸ್ ಪರಿಶೀಲಿಸಿ.',
        'https://www.ncs.gov.in/',
        1,
      ],
      [
        'Garment Stitching & Quality Checker – Regional Apparel Unit (Sample Listing)',
        'ಬಟ್ಟೆ ಹೊಲಿಗೆ ಮತ್ತು ಗುಣಮಟ್ಟ ಪರೀಕ್ಷಕರು – ಪ್ರಾದೇಶಿಕ ಉಡುಪು ಘಟಕ (ಮಾದರಿ ಹುದ್ದೆ)',
        'Hassan District Apparel Cluster Model (Sample Demonstration)',
        'ಹಾಸನ ಜಿಲ್ಲಾ ಉಡುಪು ಘಟಕ ಮಾದರಿ (ಮಾದರಿ ಪ್ರದರ್ಶನ)',
        'Private Jobs',
        'Hassan Industrial Area, Karnataka',
        'ಹಾಸನ ಕೈಗಾರಿಕಾ ಪ್ರದೇಶ, ಕರ್ನಾಟಕ',
        'Tailoring & Fashion Designing Certificate / Experience',
        'ಟೈಲರಿಂಗ್ ಮತ್ತು ಫ್ಯಾಷನ್ ವಿನ್ಯಾಸ ಪ್ರಮಾಣಪತ್ರ / ಅನುಭವ',
        'Illustrative listing for trained tailoring graduates seeking regional factory or unit employment.',
        'ಟೈಲರಿಂಗ್ ತರಬೇತಿ ಪಡೆದ ಅಭ್ಯರ್ಥಿಗಳಿಗಾಗಿ ಪ್ರಾದೇಶಿಕ ಘಟಕ ಉದ್ಯೋಗದ ಮಾದರಿ ಪಟ್ಟಿ.',
        null,
        0,
        'Demonstration record. Visit Skill India Digital or NCS for verified regional textile & apparel vacancies.',
        'ಇದು ಮಾದರಿ ದಾಖಲೆಯಾಗಿದೆ. ದೃಢೀಕೃತ ಉದ್ಯೋಗಗಳಿಗಾಗಿ ಸ್ಕಿಲ್ ಇಂಡಿಯಾ ಡಿಜಿಟಲ್ ಅಥವಾ ಎನ್‌ಸಿಎಸ್ ನೋಡಿ.',
        'https://www.skillindiadigital.gov.in/',
        1,
      ],
    ];

    for (const j of jobs) {
      insertJob.run(...j);
    }
  }

  const schemeCount = (db.prepare(`SELECT COUNT(*) AS count FROM schemes`).get() as { count: number }).count;
  if (schemeCount === 0) {
    const insertScheme = db.prepare(`
      INSERT INTO schemes (
        name_en, name_kn, category, purpose_en, purpose_kn,
        eligibility_en, eligibility_kn, benefits_en, benefits_kn,
        procedure_en, procedure_kn, official_link
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const schemes = [
      [
        'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)',
        'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕೌಶಲ್ಯ ವಿಕಾಸ ಯೋಜನೆ (PMKVY 4.0)',
        'Skill Development',
        'Flagship scheme of the Ministry of Skill Development & Entrepreneurship to provide industry-relevant skill training and NSQF certification to youth.',
        'ಯುವಕರಿಗೆ ಉದ್ಯೋಗ ಆಧಾರಿತ ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ರಾಷ್ಟ್ರೀಯ ಪ್ರಮಾಣಪತ್ರ ನೀಡುವ ಕೇಂದ್ರ ಸರ್ಕಾರದ ಪ್ರಮುಖ ಯೋಜನೆ.',
        'Indian youth, school/college dropouts, or unemployed residents meeting course-specific age and education criteria.',
        'ಭಾರತೀಯ ಯುವಕರು, ಶಾಲೆ/ಕಾಲೇಜು ಬಿಟ್ಟವರು ಅಥವಾ ನಿರುದ್ಯೋಗಿ ಅಭ್ಯರ್ಥಿಗಳು.',
        'Free short-term skill training, assessment, and government-recognized certification through accredited centres.',
        'ಮಾನ್ಯತೆ ಪಡೆದ ಕೇಂದ್ರಗಳ ಮೂಲಕ ಉಚಿತ ಅಲ್ಪಾವಧಿ ಕೌಶಲ್ಯ ತರಬೇತಿ ಮತ್ತು ಸರ್ಕಾರಿ ಪ್ರಮಾಣಪತ್ರ.',
        'Register online on the Skill India Digital portal, verify Aadhaar/mobile, and select an accredited training centre near Hassan.',
        'ಸ್ಕಿಲ್ ಇಂಡಿಯಾ ಡಿಜಿಟಲ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ, ಆಧಾರ್ ಪರಿಶೀಲಿಸಿ, ಹಾಸನ ಜಿಲ್ಲೆಯ ಹತ್ತಿರದ ತರಬೇತಿ ಕೇಂದ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
        'https://www.skillindiadigital.gov.in/',
      ],
      [
        'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)',
        'ಮಹಾತ್ಮ ಗಾಂಧಿ ರಾಷ್ಟ್ರೀಯ ಗ್ರಾಮೀಣ ಉದ್ಯೋಗ ಖಾತ್ರಿ ಯೋಜನೆ (MGNREGA)',
        'Rural Employment',
        'Guarantees livelihood security in rural areas by providing wage employment for rural infrastructure, water conservation, and farm assets.',
        'ಗ್ರಾಮೀಣ ಮೂಲಸೌಕರ್ಯ ಮತ್ತು ಜಲ ಸಂರಕ್ಷಣೆ ಕಾಮಗಾರಿಗಳ ಮೂಲಕ ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳಿಗೆ ಉದ್ಯೋಗ ಭದ್ರತೆ ಒದಗಿಸುವ ಯೋಜನೆ.',
        'Adult members of rural households willing to do unskilled manual work.',
        'ಗ್ರಾಮೀಣ ಕುಟುಂಬಗಳ ವಯಸ್ಕ ಸದಸ್ಯರು (ಅಕುಶಲ ದೈಹಿಕ ಕೆಲಸ ಮಾಡಲು ಸಿದ್ಧರಿರುವವರು).',
        'Guaranteed up to 100 days of wage employment per household in a financial year as per statutory norms.',
        'ಕಾನೂನು ನಿಯಮಗಳ ಪ್ರಕಾರ ಪ್ರತಿ ಆರ್ಥಿಕ ವರ್ಷದಲ್ಲಿ ಕುಟುಂಬಕ್ಕೆ 100 ದಿನಗಳ ವೇತನ ಸಹಿತ ಉದ್ಯೋಗ ಖಾತ್ರಿ.',
        'Apply for a Job Card at the Madalu Gram Panchayat office with household ID and bank account details.',
        'ಮಾದಲು ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಕಚೇರಿಯಲ್ಲಿ ಕುಟುಂಬದ ಗುರುತಿನ ಚೀಟಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳೊಂದಿಗೆ ಜಾಬ್ ಕಾರ್ಡ್‌ಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
        'https://nrega.nic.in/',
      ],
      [
        'Pradhan Mantri Mudra Yojana (PMMY)',
        'ಪ್ರಧಾನ ಮಂತ್ರಿ ಮುದ್ರಾ ಯೋಜನೆ (PMMY)',
        'Entrepreneurship',
        'Facilitates institutional credit access for non-corporate, non-farm small and micro-enterprises such as tailoring units, shops, and rural services.',
        'ಟೈಲರಿಂಗ್ ಘಟಕಗಳು, ಸಣ್ಣ ಅಂಗಡಿಗಳು ಮತ್ತು ಗ್ರಾಮೀಣ ಸೇವಾ ಉದ್ಯಮಗಳಿಗೆ ಬ್ಯಾಂಕ್ ಸಾಲ ಸೌಲಭ್ಯ ಒದಗಿಸುವ ಯೋಜನೆ.',
        'Any Indian citizen with a viable small business plan in manufacturing, trading, or services.',
        'ಉತ್ಪಾದನೆ, ವ್ಯಾಪಾರ ಅಥವಾ ಸೇವಾ ವಲಯದಲ್ಲಿ ಸಣ್ಣ ಉದ್ಯಮ ಯೋಜನೆ ಹೊಂದಿರುವ ಭಾರತೀಯ ನಾಗರಿಕರು.',
        'Collateral-free business loans across Shishu, Kishore, and Tarun categories through participating banks and NBFCs.',
        'ಶಿಶು, ಕಿಶೋರ್ ಮತ್ತು ತರುಣ್ ವರ್ಗಗಳ ಅಡಿಯಲ್ಲಿ ಬ್ಯಾಂಕ್‌ಗಳ ಮೂಲಕ ಆಧಾರ ರಹಿತ ಉದ್ಯಮ ಸಾಲ ಸೌಲಭ್ಯ.',
        'Prepare a simple business plan and apply via JanSamarth portal or your nearest nationalized bank branch in Arsikere.',
        'ಸರಳ ವ್ಯಾಪಾರ ಯೋಜನೆಯನ್ನು ಸಿದ್ಧಪಡಿಸಿ ಜನಸಮರ್ಥ್ ಪೋರ್ಟಲ್ ಅಥವಾ ಅರಸೀಕೆರೆಯ ಹತ್ತಿರದ ಬ್ಯಾಂಕ್ ಶಾಖೆಯಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
        'https://www.mudra.org.in/',
      ],
      [
        'Deendayal Antyodaya Yojana – National Rural Livelihoods Mission (DAY-NRLM / Sanjeevini)',
        'ದೀನದಯಾಳ್ ಅಂತ್ಯೋದಯ ಯೋಜನೆ – ರಾಷ್ಟ್ರೀಯ ಗ್ರಾಮೀಣ ಜೀವನೋಪಾಯ ಮಿಷನ್ (ಸಂಜೀವಿನಿ)',
        'Women Empowerment',
        'Organizes rural women into Self-Help Groups (SHGs) and supports financial inclusion, livelihood training, and micro-enterprise development.',
        'ಗ್ರಾಮೀಣ ಮಹಿಳೆಯರನ್ನು ಸ್ವಸಹಾಯ ಸಂಘಗಳಾಗಿ ಸಂಘಟಿಸಿ ಆರ್ಥಿಕ ಸಬಲೀಕರಣ ಮತ್ತು ಜೀವನೋಪಾಯ ತರಬೇತಿ ನೀಡುವ ಯೋಜನೆ.',
        'Rural women households, particularly members of village Self-Help Groups (SHGs).',
        'ಗ್ರಾಮೀಣ ಮಹಿಳಾ ಕುಟುಂಬಗಳು, ವಿಶೇಷವಾಗಿ ಗ್ರಾಮ ಸ್ವಸಹಾಯ ಸಂಘಗಳ ಸದಸ್ಯರು.',
        'Revolving funds, community investment support, interest-subsidized SHG credit, and livelihood skill guidance.',
        'ಆವರ್ತ ನಿಧಿ, ಸಮುದಾಯ ಹೂಡಿಕೆ ನೆರವು, ಕಡಿಮೆ ಬಡ್ಡಿ ದರದ ಸ್ವಸಹಾಯ ಸಂಘದ ಸಾಲ ಮತ್ತು ಉದ್ಯೋಗ ಮಾರ್ಗದರ್ಶನ.',
        'Contact the Gram Panchayat Sanjeevini / NRLM cluster coordinator in Madalu or Arsikere Taluk.',
        'ಮಾದಲು ಅಥವಾ ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕಿನ ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಸಂಜೀವಿನಿ / ಎನ್‌ಆರ್‌ಎಲ್‌ಎಂ ಸಂಯೋಜಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        'https://nrlm.gov.in/',
      ],
      [
        'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) & Karnataka Raitha Mitr',
        'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ (PM-KISAN) ಮತ್ತು ಕರ್ನಾಟಕ ರೈತ ಮಿತ್ರ',
        'Agricultural Development',
        'Provides income support and official agricultural extension services, soil health cards, and crop advisory to landholding farmer families.',
        'ರೈತ ಕುಟುಂಬಗಳಿಗೆ ಆರ್ಥಿಕ ನೆರವು ಮತ್ತು ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಹಾಗೂ ಬೆಳೆ ಸಲಹಾ ಸೇವೆಗಳನ್ನು ಒದಗಿಸುವ ಯೋಜನೆಗಳು.',
        'Eligible landholding farmer families as verified in state land records and FRUITS portal.',
        'ರಾಜ್ಯ ಭೂ ದಾಖಲೆಗಳು ಮತ್ತು ಫ್ರೂಟ್ಸ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿತ ಅರ್ಹ ರೈತ ಕುಟುಂಬಗಳು.',
        'Direct benefit income support under PM-KISAN and subsidized seeds, micro-irrigation, and advisories via Karnataka Raitha Samparka Kendras.',
        'ಪಿಎಂ-ಕಿಸಾನ್ ನೇರ ಆರ್ಥಿಕ ನೆರವು ಹಾಗೂ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರಗಳ ಮೂಲಕ ಸಬ್ಸಿಡಿ ಬೀಜಗಳು, ಹನಿ ನೀರಾವರಿ ಮತ್ತು ತಾಂತ್ರಿಕ ಸಲಹೆ.',
        'Complete e-KYC on PM-KISAN portal and register Farmer ID at the Arsikere Taluk Raitha Samparka Kendra.',
        'ಪಿಎಂ-ಕಿಸಾನ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಇ-ಕೆವೈಸಿ ಪೂರ್ಣಗೊಳಿಸಿ ಮತ್ತು ಅರಸೀಕೆರೆ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರದಲ್ಲಿ ರೈತ ಐಡಿ ನೋಂದಾಯಿಸಿ.',
        'https://pmkisan.gov.in/',
      ],
    ];

    for (const sc of schemes) {
      insertScheme.run(...sc);
    }
  }

  const oppCount = (db.prepare(`SELECT COUNT(*) AS count FROM opportunities`).get() as { count: number }).count;
  if (oppCount === 0) {
    const insertOpp = db.prepare(`
      INSERT INTO opportunities (
        title_en, title_kn, category, summary_en, summary_kn,
        location_en, location_kn, verification_label, official_link
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const opps = [
      [
        'Sample Weekend Digital Literacy Orientation for Madalu Students',
        'ಮಾದಲು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮಾದರಿ ವಾರಾಂತ್ಯ ಡಿಜಿಟಲ್ ಸಾಕ್ಷರತಾ ಪರಿಚಯ ಶಿಬಿರ',
        'Training Announcement',
        'Demonstration community notice: Introductory orientation covering safe internet usage, Kannada typing, and accessing government portals.',
        'ಮಾದರಿ ಸಮುದಾಯ ಸೂಚನೆ: ಸುರಕ್ಷಿತ ಇಂಟರ್ನೆಟ್ ಬಳಕೆ, ಕನ್ನಡ ಟೈಪಿಂಗ್ ಮತ್ತು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ಗಳ ಪರಿಚಯ ಕಾರ್ಯಾಗಾರ.',
        'Madalu Village, Arsikere Taluk - 573117',
        'ಮಾದಲು ಗ್ರಾಮ, ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು - 573117',
        'Sample / Demonstration',
        '',
      ],
      [
        'Register on National Career Service (NCS) for Hassan District Openings',
        'ಹಾಸನ ಜಿಲ್ಲೆಯ ಉದ್ಯೋಗಗಳಿಗಾಗಿ ರಾಷ್ಟ್ರೀಯ ವೃತ್ತಿ ಸೇವೆ (NCS) ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ',
        'Local Employment',
        'Official portal guidance: Youth from Madalu and Arsikere can create a free job-seeker profile on NCS to receive verified district alerts.',
        'ಅಧಿಕೃತ ಮಾರ್ಗದರ್ಶನ: ಮಾದಲು ಮತ್ತು ಅರಸೀಕೆರೆ ಯುವಕರು ಜಿಲ್ಲಾ ಮಟ್ಟದ ದೃಢೀಕೃತ ಉದ್ಯೋಗ ಮಾಹಿತಿಗಾಗಿ NCS ನಲ್ಲಿ ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಬಹುದು.',
        'Arsikere & Hassan District',
        'ಅರಸೀಕೆರೆ ಮತ್ತು ಹಾಸನ ಜಿಲ್ಲೆ',
        'Verified Official Info',
        'https://www.ncs.gov.in/',
      ],
      [
        'Home-Based Tailoring & SHG Craft Micro-Enterprise Guide',
        'ಮನೆ ಆಧಾರಿತ ಟೈಲರಿಂಗ್ ಮತ್ತು ಸ್ವಸಹಾಯ ಸಂಘದ ಕಿರು ಉದ್ಯಮ ಮಾರ್ಗದರ್ಶಿ',
        'Self-Employment Guidance',
        'Unverified community guidance: Learn how tailoring graduates can combine Udyam Registration with local school uniform orders.',
        'ಅನಧಿಕೃತ ಸಮುದಾಯ ಮಾರ್ಗದರ್ಶಿ: ಟೈಲರಿಂಗ್ ತರಬೇತಿ ಪಡೆದವರು ಉದ್ಯಮ್ ನೋಂದಣಿ ಮತ್ತು ಸ್ಥಳೀಯ ಸಮವಸ್ತ್ರ ಆರ್ಡರ್‌ಗಳೊಂದಿಗೆ ಸ್ವಂತ ಉದ್ಯಮ ಪ್ರಾರಂಭಿಸಬಹುದು.',
        'Madalu & Surrounding Villages',
        'ಮಾದಲು ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಗ್ರಾಮಗಳು',
        'Unverified Community Notice',
        'https://udyamregistration.gov.in/',
      ],
      [
        'Coconut & Ragi Value-Added Micro Processing Resource Kit',
        'ತೆಂಗು ಮತ್ತು ರಾಗಿ ಮೌಲ್ಯವರ್ಧಿತ ಕಿರು ಸಂಸ್ಕರಣಾ ಉದ್ಯಮ ಸಂಪನ್ಮೂಲ ಮಾಹಿತಿ',
        'Entrepreneurship Resource',
        'Explore MSME Udyam registration and food processing assistance for rural agri-entrepreneurs in the Arsikere belt.',
        'ಅರಸೀಕೆರೆ ವಲಯದ ಕೃಷಿ ಉದ್ಯಮಿಗಳಿಗಾಗಿ ಎಂಎಸ್‌ಎಂಇ ಉದ್ಯಮ್ ನೋಂದಣಿ ಮತ್ತು ಆಹಾರ ಸಂಸ್ಕರಣಾ ನೆರವಿನ ಮಾಹಿತಿ.',
        'Arsikere Taluk, Hassan',
        'ಅರಸೀಕೆರೆ ತಾಲ್ಲೂಕು, ಹಾಸನ',
        'Verified Official Info',
        'https://udyamregistration.gov.in/',
      ],
    ];

    for (const o of opps) {
      insertOpp.run(...o);
    }
  }
}
