const fs = require('fs');
const path = require('path');

const data = {
  Books: {
    'course-materials': ['Data Structures & Algorithms', 'Physics Fundamentals', 'Linear Algebra', 'Microbiology Text', 'Economics 101', 'Intro to Psychology', 'Organic Chemistry'],
    'fiction': ['The Alchemist', 'To Kill a Mockingbird', '1984 George Orwell', 'Dune by Frank Herbert', 'Harry Potter Box Set'],
    'test-prep': ['GRE Official Guide', 'GMAT Prep 2024', 'CAT Previous Papers', 'GATE CSE Past Papers'],
    'non-fiction': ['Atomic Habits', 'Sapiens', 'Thinking Fast and Slow', 'The Subtle Art of Not Giving a F']
  },
  Notes: {
    'engineering-notes': ['Data Structures Handwritten Notes', 'Thermodynamics Notes', 'Fluid Mechanics Hand Notes', 'Digital Logic Design Complete Notes', 'Control Systems Class Notes'],
    'medical-notes': ['Anatomy Flashcards', 'Pathology High Yield Notes', 'Biochemistry Mind Maps', 'Physiology Notes', 'Pharmacology Crib Sheets'],
    'commerce-notes': ['Accounting Principles Notes', 'Corporate Law Summary', 'Macroeconomics Class Notes', 'Taxation Complete Book', 'Business Finance Formulas'],
    'arts-notes': ['World History Timeline', 'Political Science Semester 1 Notes', 'Sociology Theories Summarized', 'Intro to Philosophy Notes', 'English Literature Summary']
  },
  Electronics: {
    'laptops': ['MacBook Air M1 (Used)', 'Dell XPS 13', 'Lenovo Thinkpad T14', 'HP Pavilion Gaming Laptop', 'Acer Swift 3', 'Asus ROG Zephyrus'],
    'headphones': ['Sony WH-1000XM4', 'AirPods Pro 2nd Gen', 'Boat Rockerz 450', 'JBL Tune 500BT', 'Sennheiser HD 400s'],
    'calculators': ['Casio fx-991EX ClassWiz', 'Texas Instruments TI-84', 'Texas Instruments TI-30X', 'Casio fx-82MS', 'Casio fx-100AU Plus'],
    'storage': ['SanDisk 128GB Pendrive', 'Seagate 1TB External HDD', 'Samsung T7 500GB SSD', 'Crucial MX500 USB']
  },
  Stationery: {
    'notebooks': ['Classmate 200 Pages Grid', 'A4 Spiral Notebook Set of 4', 'Dotted Journal Notebook', 'Laboratory Manual', 'Graph Book', 'Moleskine Classic Notebook'],
    'pens-markers': ['Pilot V7 Hi-Tecpoint Pack', 'Sharpie Highlighters 6 Pack', 'Reynolds Ball Pen Set', 'Pentel EnerGel 0.7mm', 'Copic Markers Set of 12'],
    'art-supplies': ['Faber-Castell 24 Color Pencils', 'Winsor & Newton Watercolors', 'A3 Sketchpad 150gsm', 'Canvas Boards 8x10', 'Acrylic Paint Set'],
    'organizers': ['Expanding File Folder', 'Desk Organizer Mesh', 'Ring Binder Folder', 'Sticky Notes Pack']
  },
  'Hostel Essentials': {
    'bedding': ['Single Bed Mattress Topper', 'Cotton Bedsheet with Pillow Cover', 'Warm Winter Blanket', 'Memory Foam Pillow', 'Sleeping Bag'],
    'appliances': ['Electric Kettle 1.2L', 'Mini Iron', 'Induction Cooktop', 'Table Fan Small', 'Bread Toaster'],
    'storage-boxes': ['Underbed Storage Bags', 'Plastic Storage Crates', 'Laundry Basket Foldable', 'Over the Door Hooks', 'Shoe Organizer'],
    'cleaning': ['Broom & Dustpan Set', 'Washing Detergent 5kg', 'Bucket and Mug Set', 'Multipurpose Cleaner Spray']
  },
  Cycles: {
    'bicycles': ['Hero Sprint 26T', 'Firefox Dart 2.0', 'Hercules Roadeo', 'Decathlon Rockrider 340', 'Avon Element 27.5T', 'Montra Trance Pro'],
    'cycle-accessories': ['Studds Cycle Helmet', 'U-Lock Heavy Duty', 'LED Cycle Headlight and Taillight', 'Water Bottle Holder', 'Gel Seat Cover'],
    'cycle-parts': ['Bicycle Chain Lube', 'Extra Inner Tube 26"', 'Flat Tire Repair Kit', 'Cycle Mudguards Set', 'Replacement Pedals', 'Brake Pads Set']
  },
  Accessories: {
    'backpacks': ['Nike Element Backpack', 'Wildcraft 30L Waterproof Bag', 'American Tourister College Bag', 'JanSport SuperBreak', 'F Gear Casual Backpack'],
    'tech-accessories': ['iPhone 13 Silicone Case', 'Laptop Sleeve 14 inch', 'MacBook Keyboard Cover', 'Universal Travel Adapter', 'Laptop Stand Aluminum'],
    'bottles-mugs': ['Milton Thermosteel 1L', 'Insulated Coffee Mug', 'Glass Water Bottle with Sleeve', 'Protein Shaker Bottle', 'Ceramic Tea Mug']
  }
};

const keywordMap = {
  'course-materials': 'textbook',
  'fiction': 'novel',
  'test-prep': 'exam,book',
  'non-fiction': 'book',
  'engineering-notes': 'notebook,math',
  'medical-notes': 'anatomy,notes',
  'commerce-notes': 'finance,notes',
  'arts-notes': 'history,notes',
  'laptops': 'laptop',
  'headphones': 'headphone',
  'calculators': 'calculator',
  'storage': 'usb,flashdrive',
  'notebooks': 'journal',
  'pens-markers': 'marker,pen',
  'art-supplies': 'paint,brush',
  'organizers': 'desk,organizer',
  'bedding': 'bed,mattress',
  'appliances': 'kettle,iron',
  'storage-boxes': 'laundry,box',
  'cleaning': 'broom,cleaner',
  'bicycles': 'bicycle',
  'cycle-accessories': 'helmet,bike',
  'cycle-parts': 'bike,repair',
  'backpacks': 'backpack',
  'tech-accessories': 'phone,case',
  'bottles-mugs': 'mug,bottle'
};

let products = [];
let id = 1;

for (const [parentCat, subCats] of Object.entries(data)) {
  for (let i = 0; i < 20; i++) {
    const subCatIds = Object.keys(subCats);
    const subCatId = subCatIds[i % subCatIds.length];
    const items = subCats[subCatId];
    
    const baseTitle = items[Math.floor(i / subCatIds.length) % items.length] || items[0];
    const title = baseTitle + (i >= items.length * subCatIds.length ? ' (Variant ' + (Math.floor(i/subCatIds.length)+1) + ')' : '');
    
    const price = Math.floor(Math.random() * 2000) + 100;
    const popular = Math.random() > 0.5;
    const trendy = Math.random() > 0.5;

    const keyword = keywordMap[subCatId] || subCatId.replace('-',',');
    // Using loremflickr mapping without erroneous escaping
    const imageUrl1 = `https://loremflickr.com/600/600/${keyword}?lock=${id}`;
    const imageUrl2 = `https://loremflickr.com/600/600/${keyword}?lock=${id + 500}`;
    
    const prod = {
      id: id++,
      title: title,
      brand: "Campus Exchange",
      price: price,
      originalPrice: price + Math.floor(Math.random() * 500) + 50,
      description: "Available from another student right here on campus. Handed over directly avoiding shipping fees.",
      category: subCatId,
      parentCategory: parentCat.toLowerCase().replace(' ', '-'),
      rating: parseFloat((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
      reviewsCount: Math.floor(Math.random() * 50),
      topdeals: Math.random() > 0.8,
      popular: popular,
      trendy: trendy,
      suggested: Math.random() > 0.5,
      stock: Math.floor(Math.random() * 5) + 1,
      images: [imageUrl1, imageUrl2],
      accordionDetails: [
        { title: "Condition", content: "Used. Normal signs of wear." },
        { title: "Seller Info", content: "Verified Student. Available for meetup at the Campus Library." }
      ]
    };
    products.push(prod);
  }
}

const fileContent = "const products = " + JSON.stringify(products, null, 2) + ";\n\nexport default products;\n";
const outPath = path.join(__dirname, '..', 'src', 'data', 'products.js');

try {
  fs.writeFileSync(outPath, fileContent);
  console.log("Successfully generated products with LoremFlickr URLs!");
} catch (e) {
  console.error("Error writing to file:", e);
}
