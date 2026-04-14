const fs = require('fs');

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

const imagesMap = {
  Books: ["https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600", "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600", "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600"],
  Notes: ["https://images.unsplash.com/photo-1517842645767-c639042777db?w=600", "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=600", "https://images.unsplash.com/photo-1544716180-2d8872bba599?w=600"],
  Electronics: ["https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600", "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600", "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"],
  Stationery: ["https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=600", "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600", "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=600"],
  'Hostel Essentials': ["https://images.unsplash.com/photo-1522771731478-44bf10cb73c5?w=600", "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600", "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600"],
  Cycles: ["https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600", "https://images.unsplash.com/photo-1532298229144-0fc0be8d5d40?w=600", "https://images.unsplash.com/photo-1511994298241-608e28f14fde?w=600"],
  Accessories: ["https://images.unsplash.com/photo-1523206489230-c012c64b2b48?w=600", "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600", "https://images.unsplash.com/photo-1606220838315-056192d5e927?w=600"]
};

let products = [];
let id = 1;

for (const [parentCat, subCats] of Object.entries(data)) {
  for (let i = 0; i < 20; i++) {
    const subCatIds = Object.keys(subCats);
    const subCatId = subCatIds[i % subCatIds.length];
    const items = subCats[subCatId];
    // Generate a diverse range of items even if we loop over bounds
    const baseTitle = items[Math.floor(i / subCatIds.length) % items.length] || items[0];
    const title = baseTitle + (i >= items.length * subCatIds.length ? ' (Variant ' + (Math.floor(i/subCatIds.length)+1) + ')' : '');
    
    // Some random attributes
    const price = Math.floor(Math.random() * 2000) + 100;
    const popular = Math.random() > 0.5;
    const trendy = Math.random() > 0.5;
    
    const prod = {
      id: id++,
      title: title,
      brand: "Campus Essentials",
      price: price,
      originalPrice: price + Math.floor(Math.random() * 500) + 50,
      description: "A great item available from another student on campus. Perfect condition.",
      category: subCatId,
      rating: parseFloat((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
      reviewsCount: Math.floor(Math.random() * 50),
      topdeals: Math.random() > 0.8,
      popular: popular,
      trendy: trendy,
      suggested: Math.random() > 0.5,
      stock: Math.floor(Math.random() * 5) + 1,
      images: imagesMap[parentCat],
      accordionDetails: [
        { title: "Condition", content: "Used for a few months. Very reliable." },
        { title: "Seller Info", content: "Post-grad student. Available for campus meetup." }
      ]
    };
    products.push(prod);
  }
}

const fileContent = '\`const products = \${JSON.stringify(products, null, 2)};\\n\\nexport default products;\\n\`';

fs.writeFileSync('c:/Users/Dell/OneDrive/Desktop/Veracity frontend/Veracity/src/data/products.js', fileContent);
console.log("Generated " + products.length + " products!");
