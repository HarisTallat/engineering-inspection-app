/* ============================================================
   InspectPro — Mock Data Layer
   Realistic, hardcoded enterprise data (no backend)
   ============================================================ */

const DB = {
  company: { name: "InspectPro", tagline: "Building Inspection Suite" },

  engineers: [
    { id: "e1", name: "Khalid Al-Otaibi", role: "Senior Structural Engineer", sce: "SCE-114203", phone: "+966 55 214 7788", email: "k.alotaibi@inspectpro.sa", av: "av-1", initials: "KA", reports: 148, rating: 4.9, status: "Active", city: "Riyadh", specialty: "Structural" },
    { id: "e2", name: "Sara Al-Harbi", role: "MEP Inspection Engineer", sce: "SCE-098771", phone: "+966 56 909 3321", email: "s.alharbi@inspectpro.sa", av: "av-4", initials: "SH", reports: 121, rating: 4.8, status: "Active", city: "Jeddah", specialty: "Electrical" },
    { id: "e3", name: "Faisal Al-Dosari", role: "Civil Inspection Engineer", sce: "SCE-132049", phone: "+966 54 771 0092", email: "f.aldosari@inspectpro.sa", av: "av-3", initials: "FD", reports: 96, rating: 4.7, status: "Active", city: "Dammam", specialty: "Waterproofing" },
    { id: "e4", name: "Noura Al-Qahtani", role: "Architectural Engineer", sce: "SCE-145612", phone: "+966 50 338 5510", email: "n.alqahtani@inspectpro.sa", av: "av-2", initials: "NQ", reports: 73, rating: 4.9, status: "On Leave", city: "Riyadh", specialty: "Finishing" },
    { id: "e5", name: "Omar Al-Ghamdi", role: "HVAC Inspection Engineer", sce: "SCE-151877", phone: "+966 53 442 8890", email: "o.alghamdi@inspectpro.sa", av: "av-5", initials: "OG", reports: 54, rating: 4.6, status: "Active", city: "Mecca", specialty: "HVAC" },
  ],

  clients: [
    { id: "c1", name: "Abdullah Al-Rashid", phone: "+966 55 120 4432", city: "Riyadh", properties: 3 },
    { id: "c2", name: "Al-Faisaliah Developments", phone: "+966 11 293 0011", city: "Riyadh", properties: 12 },
    { id: "c3", name: "Mona Al-Subai", phone: "+966 56 774 2201", city: "Jeddah", properties: 1 },
    { id: "c4", name: "Rawabi Holding Co.", phone: "+966 12 660 8890", city: "Jeddah", properties: 8 },
    { id: "c5", name: "Tariq Bin Nasser", phone: "+966 54 009 7712", city: "Dammam", properties: 2 },
  ],

  reports: [
    {
      id: "RPT-2026-000125", client: "Al-Faisaliah Developments", engineer: "Khalid Al-Otaibi", engId: "e1",
      type: "Commercial Building", city: "Riyadh", district: "Al-Olaya", address: "King Fahd Rd, Tower B",
      area: 4200, floors: 14, date: "2026-06-28", status: "pending", rating: "Good",
      observations: 18, critical: 3, photos: 42, cover: "#6366f1",
      obs: [
        { title: "Structural crack in column C-14", cat: "Structural Elements", sev: "high", cls: "Critical", cost: 18500, rec: "Immediate epoxy injection and load assessment by structural consultant.", crack: 4.2 },
        { title: "Roof waterproofing membrane failure", cat: "Waterproofing", sev: "high", cls: "Major", cost: 27000, rec: "Full re-application of SBS membrane over 320 sqm roof area.", moist: 82 },
        { title: "Main distribution board overheating", cat: "Electrical System", sev: "high", cls: "Critical", cost: 9200, rec: "Replace breakers and re-torque terminals; thermal recheck.", temp: 78, volt: 415, current: 32, thermal: 82 },
        { title: "HVAC duct insulation degradation", cat: "HVAC", sev: "medium", cls: "Major", cost: 6400, rec: "Replace insulation on level 8-10 supply ducts.", temp: 31 },
        { title: "Floor tile hollow sound — lobby", cat: "Flooring", sev: "low", cls: "Cosmetic", cost: 2100, rec: "Re-lay 24 sqm of hollow porcelain tiles.", },
      ]
    },
    {
      id: "RPT-2026-000124", client: "Abdullah Al-Rashid", engineer: "Sara Al-Harbi", engId: "e2",
      type: "Villa", city: "Riyadh", district: "Al-Nakheel", address: "Villa 22, Street 14",
      area: 620, floors: 2, date: "2026-06-26", status: "approved", rating: "Very Good",
      observations: 9, critical: 0, photos: 21, cover: "#10b981",
      obs: [
        { title: "Minor plumbing leak — guest bathroom", cat: "Plumbing", sev: "medium", cls: "Minor", cost: 850, rec: "Replace mixer cartridge and reseal joint.", moist: 34 },
        { title: "Paint peeling on north facade", cat: "Painting", sev: "low", cls: "Cosmetic", cost: 1600, rec: "Sand and re-coat with weather-resistant paint.", },
      ]
    },
    {
      id: "RPT-2026-000123", client: "Rawabi Holding Co.", engineer: "Faisal Al-Dosari", engId: "e3",
      type: "Residential Building", city: "Jeddah", district: "Al-Hamra", address: "Block 4, Corniche Area",
      area: 2800, floors: 8, date: "2026-06-24", status: "review", rating: "Fair",
      observations: 24, critical: 5, photos: 58, cover: "#f59e0b",
      obs: [
        { title: "Water tank contamination risk", cat: "Water Tanks", sev: "high", cls: "Critical", cost: 4200, rec: "Drain, sterilize and install new sealed access covers.", },
        { title: "Exposed reinforcement — basement slab", cat: "Structural Elements", sev: "high", cls: "Critical", cost: 15800, rec: "Chip, treat corrosion, and apply repair mortar.", crack: 6.1 },
      ]
    },
    {
      id: "RPT-2026-000122", client: "Mona Al-Subai", engineer: "Noura Al-Qahtani", engId: "e4",
      type: "Apartment", city: "Jeddah", district: "Al-Salamah", address: "Apt 501, Rose Residence",
      area: 180, floors: 1, date: "2026-06-22", status: "approved", rating: "Excellent",
      observations: 4, critical: 0, photos: 12, cover: "#8b5cf6",
      obs: [
        { title: "Window seal gap — living room", cat: "Windows", sev: "low", cls: "Preventive Maintenance", cost: 400, rec: "Re-apply silicone sealant around aluminium frame.", },
      ]
    },
    {
      id: "RPT-2026-000121", client: "Tariq Bin Nasser", engineer: "Khalid Al-Otaibi", engId: "e1",
      type: "Duplex", city: "Dammam", district: "Al-Faisaliyah", address: "Duplex 7, Palm District",
      area: 340, floors: 2, date: "2026-06-20", status: "draft", rating: "Good",
      observations: 6, critical: 1, photos: 15, cover: "#3b82f6",
      obs: [
        { title: "Roof drainage slope insufficient", cat: "Roof", sev: "medium", cls: "Major", cost: 3300, rec: "Add screed to correct fall toward outlets.", moist: 46 },
      ]
    },
  ],

  approvals: [
    { id: "RPT-2026-000125", client: "Al-Faisaliah Developments", engineer: "Khalid Al-Otaibi", type: "Commercial Building", date: "2026-06-28", critical: 3, priority: "High" },
    { id: "RPT-2026-000123", client: "Rawabi Holding Co.", engineer: "Faisal Al-Dosari", type: "Residential Building", date: "2026-06-24", critical: 5, priority: "High" },
    { id: "RPT-2026-000119", client: "Al-Faisaliah Developments", engineer: "Omar Al-Ghamdi", type: "Commercial Building", date: "2026-06-18", critical: 1, priority: "Medium" },
  ],

  notifications: [
    { icon: "check", tint: "tint-green", title: "Report generated", body: "RPT-2026-000124 PDF is ready to share.", time: "12m ago" },
    { icon: "alert", tint: "tint-red", title: "3 critical observations", body: "RPT-2026-000125 flagged for urgent attention.", time: "1h ago" },
    { icon: "sync", tint: "tint-indigo", title: "Sync complete", body: "All inspections backed up to iCloud & Firebase.", time: "3h ago" },
    { icon: "doc", tint: "tint-blue", title: "Draft saved", body: "RPT-2026-000121 saved to your drafts.", time: "6h ago" },
    { icon: "clock", tint: "tint-orange", title: "Reminder", body: "Inspection for Rawabi Holding scheduled tomorrow.", time: "1d ago" },
  ],

  categories: ["Structural Elements","Roof","Waterproofing","Plumbing","Electrical System","Doors","Windows","Flooring","Painting","HVAC","Water Tanks","Exterior Works","General Notes"],

  // pending offline sync queue
  syncQueue: [
    { id: "RPT-2026-000126", client: "Tariq Bin Nasser", type: "Duplex", photos: 8, size: "14.2 MB" },
    { id: "RPT-2026-000127", client: "Mona Al-Subai", type: "Apartment", photos: 5, size: "9.6 MB" },
    { id: "DRAFT-0031", client: "Rawabi Holding Co.", type: "Residential Building", photos: 12, size: "22.1 MB" },
  ],

  templates: [
    { name: "Water Leakage", icon: "drop", tint: "tint-blue", uses: 42 },
    { name: "Structural Crack", icon: "alert", tint: "tint-red", uses: 38 },
    { name: "Roof Waterproofing Failure", icon: "roof", tint: "tint-indigo", uses: 27 },
    { name: "Floor Tile Hollow Sound", icon: "grid", tint: "tint-orange", uses: 19 },
    { name: "Plumbing Defect", icon: "wrench", tint: "tint-green", uses: 24 },
    { name: "Electrical Hazard", icon: "bolt", tint: "tint-orange", uses: 31 },
  ],

  // chart data
  monthlyReports: [
    { m: "Jan", v: 34 }, { m: "Feb", v: 41 }, { m: "Mar", v: 38 },
    { m: "Apr", v: 52 }, { m: "May", v: 47 }, { m: "Jun", v: 61 },
  ],
  revenue: [42, 55, 48, 67, 61, 82], // in SAR thousands
  ratingSplit: [ { label: "Excellent", v: 28, c: "#10b981" }, { label: "Very Good", v: 34, c: "#6366f1" }, { label: "Good", v: 22, c: "#3b82f6" }, { label: "Fair", v: 11, c: "#f59e0b" }, { label: "Poor", v: 5, c: "#ef4444" } ],
  severitySplit: [ { label: "High", v: 24, c: "#ef4444" }, { label: "Medium", v: 41, c: "#f59e0b" }, { label: "Low", v: 35, c: "#10b981" } ],

  admin: { name: "Yousef Al-Mutairi", role: "Operations Admin", initials: "YM", av: "av-1", email: "admin@inspectpro.sa" },
};

// KPIs derived
DB.kpi = {
  totalReports: 284,
  totalClients: DB.clients.length + 23,
  monthlyRevenue: 82,
  avgPrepTime: 2.4, // hours
  pendingApprovals: DB.approvals.length,
  activeEngineers: DB.engineers.filter(e => e.status === "Active").length,
};

// mutable working copy for the category manager
DB.catList = DB.categories.slice();
