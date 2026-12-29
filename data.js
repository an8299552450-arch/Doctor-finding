const AB = ["Faroance/ER","Faroance-CV","Cefiance","Linezoact 600","Zaviance","Teicoance","Cefrance-ES","Tobance-CZ","Cefpime-TZ","Auxibact","Tazocin","Tazoance","Xedclav","Torrbeta","Meroance","Meroance-S","Ertance","Fosfoance Injection","Coliance","Polyance","Minoance","Tigeance","Tigeance-Plus","T-Doxy","Torrnam","Clindance","Dulance"];
const GLU = "Glutance (Sachet, Tablet, Injection)";
const PAN = "Pantance (40/DSR, IV)";
const ESO = "Esoance (40/DSR, Injection)";
const HEP = "Hepabiz (Sachet, Injection)";

const CATEGORIES = {
  "General Surgery": [...AB, "Legjective","Safegut","Alcoance Kit","Pruance",HEP,"Ursoance","Rifance"],
  "Medicine": [...AB, GLU,"Sarcoance","Q-Ance","Torrzinc","Albuance"],
  "Gastro": ["Ursoance","Pruance","Pegetor","Easygut","Fibreance",HEP,"Hepabiz XT","Torrsame","Alcoance Tab","Alcoance Kit","Safegut","TG-Raft","Torrgel","Torrgel-O",PAN,ESO,"Rifance","Mebeance-XR","Actoance","Azoance-50","Terlibid","Levoance 25","Vomiance","Torrzinc","Albuance","Faroance/ER","Faroance-CV","Cefiance","Torrpenta-50"],
  "Nephrology": ["Ketoance","Renoance","Fosfoance Sachet","Fosfoance Injection","Faroance/ER","Faroance-CV","Cefiance",PAN,ESO,"Legjective","Safegut","Alcoance Tab","Alcoance Kit","Sodance IV"],
  "Urology": ["Fosfoance Sachet", ...AB, "Legjective",PAN,ESO,"Safegut"],
  "Gynae": ["Ursoance",GLU,PAN,ESO,"Multivitamin","Hepabiz XT","Legjective","Albuance","Cadzim","Fosfoance Sachet", ...AB],
  "Endocrinology": ["Legjective","Torrbest","Linezoact 600","Cefiance","Cadzim",PAN,ESO],
  "Geriatric": [GLU,"Sarcoance","Q-Ance","Torrzinc","Albuance"],
  "Neurology": ["Alcoance Tab","Alcoance Kit","Legjective",PAN,ESO,"Pruance","Cognitor","Multivitamin","Torbal-1500","Torrbest","Vitmin-8"],
  "Hematology": ["Cedodrine","Torrparin (5,000 and 25,000 IU)"],
  "Chest": ["Ursoance",PAN,ESO,GLU,"Multivitamin","Legjective","Safegut","Montance-AD","Mucoance-N","Mucoance Injection", ...AB],
  "Cardiology": [PAN,ESO,"Cedodrine","Legjective","Multivitamin","Albuance","Renoance","Ketoance","Cadzim","Torrparin (5,000 and 25,000 IU)"],
  "Ortho": ["Linezoact 600","Cefiance","Cadzim","Albuance","Legjective","Torrbest","Nafoance","Torrpenta-50"],
  "Emergency": ["Parance","Cortance","Predeance","Zinance"],
  "Oncology": ["Alcoance Kit",GLU,"Safegut","Multivitamin","Pruance","Legjective","Albuance","Torbal-1500","Torrbest","Torrzinc", ...AB],
  "Other": [],
  "Neuro Surgeon": ["Alcoance Tab","Alcoance Kit","Legjective",PAN,ESO,"Pruance","Cognitor","Multivitamin","Torbal-1500","Torrbest","Vitmin-8", ...AB],
  "Pedia": ["Cognitor","Torrzinc"]
};

const DOCTORS_BY_CAT = {
  "General Surgery": ["R.N. Meena","Prakhar Jaiswal","S.P. Mishra","Rahul Khanna","Seema Khanna","Satendra Kumar","Sumit Sharma","Vipul Srivastav","Vivek Katiyar","Punit Kumar","S.K. Tiwari","Arvind Pratap","Anurag Dixit"],
  "Medicine": ["L.P. Meena","Arun Kr. Singh","Santosh Kr. Singh","Deepak Gautam","Manaswi Chaubey","Rohit Gupta","Shweta Shah","Pawni","Ankita Sarkar","Adil Rasheed","S.K. Yadav"],
  "Gastro": ["Devesh Prakash Yadav","Vinod Kumar","Anurag Tiwari","Indresh Dixit","Nilesh Rai","Ajay Singhla","Vinit Kumar","Nilesh Patel","Shubhdeep Banerjee","Amrita Jha","Siddharth Vats","Ujjwal","Mohiuddin Al Amin","Kanhaiya Bansal","Abhishek","Paras Mahajan","S.S. Parihar","Chandan Gupta","Abhishek Verma"],
  "Nephrology": ["Shivendra Singh","Abdullah","Sana Sadaf","Nitin Bajpai","Nivedita Pandit"],
  "Urology": ["Ujjwal Pathak","Lalit Agrawal","Sameer Trivedi","Pankaj Jaiswal","Narayan Shubham","Vikash Mishra","Madan Gopal","Rakesh Rai","P.K. Keshari","Puneet Kumar"],
  "Gynae": ["Shikha Sachan","Anjali Rani","Lavanya Anuranjni","Jigyasha Singh","Lavina Chaubey","Amrita Diwakar","Suchi Jain","Uma Pandey","Sakshi Agrawal","Sangita Rai","Kriti Kaithwas","Mamta","Deepti","Priti Gautam","Suvritya","Anupama Singh","Anupma"],
  "Endocrinology": ["Ujjwal Aggarwal","Isha Stuti","Ruchita","Vikram Jain","Suvarthi Roy","Ritesh Kumar","N.K. Agrawal","Aachal Goyal"],
  "Geriatric": ["S.S. Chakravarty","Anoop Singh","Saurabh Pathania","Arun Kumar","Devbrat Brahma"],
  "Neurology": ["Abhishek Pathak","Anand Kumar","Varun Kumar Singh","Sunil Sharma","Saparya Tripathi"],
  "Hematology": ["Abhishek Maurya"],
  "Chest": ["Mohit Bhatia","Atul Tiwari","Deepak Shah","Naveen Kumar","Binod Singh"],
  "Cardiology": ["Aqdas Mumtaz","Suraj Chaturvedi","Sanjay Kumar"],
  "Ortho": ["Amit Jha","Pravesh Sharma"],
  "Emergency": ["Ramesh"],
  "Oncology": ["Rahul Singh","Shivra Mishra","Deepak Kumar Singh","Ankita Patel","Gaurav Goswami","Neha Gupta","Subohi Jafar","Somashree Sahoo","Abhishek Das"],
  "Other": ["Varun Pathak","J.N. Kashyap","M.G. Gupta","S.S. Behera"]
};

const DEFAULT_DATA = { categories: CATEGORIES, doctors: [], images: {} };
for (const [cat, names] of Object.entries(DOCTORS_BY_CAT)) {
  names.forEach(n => DEFAULT_DATA.doctors.push({ name: n, categories: [cat] }));
}
DEFAULT_DATA.doctors.find(d => d.name === 'Shivra Mishra').categories = ['Oncology', 'Gynae'];
