// categoriesData.js
// Export a CATEGORIES map keyed by top-level nav labels.
// Each value is an array of "columns" used by MegaMenu.jsx

export const CATEGORIES = {
  Books: [
    { title: "Course Materials", items: ["Textbooks", "Reference Books", "Previous Year Papers", "Dictionaries"] },
    { title: "Fiction & Poetry", items: ["Novels", "Short Stories", "Classic Literature", "Sci-Fi & Fantasy"] },
    { title: "Non-Fiction", items: ["Biographies", "Self-Help", "Business & Economics", "History"] },
    { title: "Test Prep", items: ["GRE/GMAT", "CAT/GATE", "UPSC", "Language Exams"] },
  ],
  Notes: [
    { title: "Engineering", items: ["Computer Science", "Mechanical", "Electrical", "Civil"] },
    { title: "Medical", items: ["Anatomy", "Physiology", "Biochemistry", "Pathology"] },
    { title: "Arts & Humanities", items: ["History", "Political Science", "Economics", "Sociology"] },
    { title: "Commerce", items: ["Accounting", "Finance", "Business Studies", "Taxation"] },
  ],
  Electronics: [
    { title: "Computers", items: ["Laptops", "Tablets", "Desktop PCs", "Monitors"] },
    { title: "Accessories", items: ["Keyboards & Mice", "Headphones/Earphones", "Cables & Adapters", "Webcams"] },
    { title: "Calculators", items: ["Scientific Calculators", "Graphing Calculators", "Basic Calculators"] },
    { title: "Storage", items: ["External Hard Drives", "USB Flash Drives", "SD Cards"] },
  ],
  Stationery: [
    { title: "Writing", items: ["Pens & Pencils", "Highlighters", "Markers", "Erasers & Sharpeners"] },
    { title: "Paper", items: ["Notebooks", "Print Paper", "Sticky Notes", "Index Cards"] },
    { title: "Organizers", items: ["Binders & Folders", "Planners & Diaries", "Desk Organizers"] },
    { title: "Art Supplies", items: ["Paints", "Brushes", "Sketchbooks", "Drawing Pencils"] },
  ],
  "Hostel Essentials": [
    { title: "Bedding", items: ["Bed Sheets", "Pillows & Cases", "Blankets", "Mattress Protectors"] },
    { title: "Room Appliances", items: ["Table Lamps", "Electric Kettles", "Mini Fridges", "Fans"] },
    { title: "Storage", items: ["Laundry Baskets", "Storage Boxes", "Hangers"] },
    { title: "Cleaning", items: ["Brooms & Dustpans", "Disinfectants", "Trash Cans"] },
  ],
  Cycles: [
    { title: "Bicycles", items: ["Mountain Bikes", "City Bikes", "Hybrid Bikes", "BMX"] },
    { title: "Accessories", items: ["Helmets", "Locks", "Lights & Reflectors", "Pumps"] },
    { title: "Parts", items: ["Tires & Tubes", "Chains", "Pedals", "Seats"] },
    { title: "Maintenance", items: ["Lubricants", "Cleaning Kits", "Tool Kits"] },
  ],
  Accessories: [
    { title: "Bags", items: ["Backpacks", "Messenger Bags", "Laptop Sleeves", "Duffel Bags"] },
    { title: "Tech", items: ["Power Banks", "Phone Cases", "Screen Protectors"] },
    { title: "Personal", items: ["Watches", "Sunglasses", "Wallets", "Umbrellas"] },
    { title: "Misc", items: ["Water Bottles", "Coffee Mugs", "Keychains"] },
  ]
};