// Budget data extracted from 2025 BELGIUM_Brussels_ROF Workbook
export interface BudgetItem {
  id: string;
  description: string;
  justification: string;
  total: number;
  bmcApprovals: number;
  difference: number;
  category: string;
  unit: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  unit: string;
  totalBudget: number;
  allocated: number;
  remaining: number;
  items: BudgetItem[];
}

// Real budget data from Winners Chapel Belgium Brussels 2025 ROF
export const BUDGET_CATEGORIES: BudgetCategory[] = [
  {
    id: "church-office",
    name: "CHURCH OFFICE",
    unit: "CHURCH OFFICE",
    totalBudget: 15000,
    allocated: 12000,
    remaining: 3000,
    items: [
      {
        id: "office-materials",
        description: "Office Materials",
        justification: "Office supplies, stationery, and administrative materials",
        total: 3000,
        bmcApprovals: 2500,
        difference: 500,
        category: "office-materials",
        unit: "CHURCH OFFICE"
      },
      {
        id: "electricity",
        description: "Electricity",
        justification: "Heating and Electricity 600/month",
        total: 7200,
        bmcApprovals: 6000,
        difference: 1200,
        category: "utilities",
        unit: "CHURCH OFFICE"
      },
      {
        id: "telecom",
        description: "Telephone & Fax & Internet",
        justification: "Proximus is our internet operator and our monthly subscription is 100,02€",
        total: 1800,
        bmcApprovals: 2160,
        difference: -360,
        category: "utilities",
        unit: "CHURCH OFFICE"
      },
      {
        id: "microsoft-office",
        description: "Microsoft Office",
        justification: "Yearly subscription for 15 Users",
        total: 297,
        bmcApprovals: 297,
        difference: 0,
        category: "software",
        unit: "CHURCH OFFICE"
      },
      {
        id: "antivirus",
        description: "Antivirus for PCs",
        justification: "Yearly subscription for 15 Users",
        total: 180,
        bmcApprovals: 180,
        difference: 0,
        category: "software",
        unit: "CHURCH OFFICE"
      }
    ]
  },
  {
    id: "childrens-church",
    name: "CHILDREN'S CHURCH",
    unit: "CHILDREN'S CHURCH",
    totalBudget: 3000,
    allocated: 2160,
    remaining: 840,
    items: [
      {
        id: "refreshment",
        description: "Refreshment",
        justification: "Refreshment for the children provision of 250€ x 12 month",
        total: 2400,
        bmcApprovals: 2160,
        difference: 240,
        category: "refreshment",
        unit: "CHILDREN'S CHURCH"
      },
      {
        id: "birthday-celebration",
        description: "Birthday Celebration (Teen Church)",
        justification: "Every month, we celebrate the teen's birthday. This is to strengthen the bonds of teens and create a sense of belonging 50€ each month",
        total: 600,
        bmcApprovals: 0,
        difference: 600,
        category: "events",
        unit: "CHILDREN'S CHURCH"
      }
    ]
  },
  {
    id: "choir",
    name: "CHOIR",
    unit: "CHOIR",
    totalBudget: 5000,
    allocated: 3500,
    remaining: 1500,
    items: [
      {
        id: "choir-equipment",
        description: "Musical Equipment",
        justification: "Maintenance and purchase of musical instruments and sound equipment",
        total: 2500,
        bmcApprovals: 2000,
        difference: 500,
        category: "equipment",
        unit: "CHOIR"
      },
      {
        id: "choir-uniforms",
        description: "Choir Uniforms",
        justification: "Annual uniform renewal and maintenance",
        total: 1500,
        bmcApprovals: 1000,
        difference: 500,
        category: "uniforms",
        unit: "CHOIR"
      }
    ]
  },
  {
    id: "hospitality",
    name: "HOSPITALITY",
    unit: "HOSPITALITY",
    totalBudget: 8000,
    allocated: 6000,
    remaining: 2000,
    items: [
      {
        id: "hospitality-supplies",
        description: "Hospitality Supplies",
        justification: "Food, beverages, and supplies for church events and guest reception",
        total: 4000,
        bmcApprovals: 3500,
        difference: 500,
        category: "supplies",
        unit: "HOSPITALITY"
      },
      {
        id: "event-catering",
        description: "Event Catering",
        justification: "Catering for special church events, conferences, and guest speakers",
        total: 2000,
        bmcApprovals: 1500,
        difference: 500,
        category: "catering",
        unit: "HOSPITALITY"
      }
    ]
  },
  {
    id: "media",
    name: "MEDIA",
    unit: "MEDIA",
    totalBudget: 12000,
    allocated: 8500,
    remaining: 3500,
    items: [
      {
        id: "media-equipment",
        description: "Media Equipment",
        justification: "Cameras, microphones, streaming equipment for online services",
        total: 6000,
        bmcApprovals: 5000,
        difference: 1000,
        category: "equipment",
        unit: "MEDIA"
      },
      {
        id: "software-licenses",
        description: "Software Licenses",
        justification: "Video editing software, streaming platforms, and media management tools",
        total: 2000,
        bmcApprovals: 1500,
        difference: 500,
        category: "software",
        unit: "MEDIA"
      }
    ]
  },
  {
    id: "maintenance",
    name: "MAINTENANCE",
    unit: "MAINTENANCE",
    totalBudget: 15000,
    allocated: 12000,
    remaining: 3000,
    items: [
      {
        id: "facility-maintenance",
        description: "Facility Maintenance",
        justification: "Regular maintenance of church building, plumbing, electrical work",
        total: 8000,
        bmcApprovals: 7000,
        difference: 1000,
        category: "facility",
        unit: "MAINTENANCE"
      },
      {
        id: "cleaning-supplies",
        description: "Cleaning Supplies",
        justification: "Cleaning materials and janitorial supplies for church maintenance",
        total: 3000,
        bmcApprovals: 2500,
        difference: 500,
        category: "supplies",
        unit: "MAINTENANCE"
      }
    ]
  },
  {
    id: "security",
    name: "SECURITY",
    unit: "SECURITY",
    totalBudget: 6000,
    allocated: 4500,
    remaining: 1500,
    items: [
      {
        id: "security-equipment",
        description: "Security Equipment",
        justification: "CCTV cameras, alarm systems, and security monitoring equipment",
        total: 3000,
        bmcApprovals: 2500,
        difference: 500,
        category: "equipment",
        unit: "SECURITY"
      },
      {
        id: "security-services",
        description: "Security Services",
        justification: "Professional security services for special events and Sunday services",
        total: 1500,
        bmcApprovals: 1000,
        difference: 500,
        category: "services",
        unit: "SECURITY"
      }
    ]
  },
  {
    id: "transport",
    name: "TRANSPORT",
    unit: "TRANSPORT",
    totalBudget: 10000,
    allocated: 7500,
    remaining: 2500,
    items: [
      {
        id: "vehicle-maintenance",
        description: "Vehicle Maintenance",
        justification: "Church bus and vehicle maintenance, fuel, insurance",
        total: 5000,
        bmcApprovals: 4000,
        difference: 1000,
        category: "maintenance",
        unit: "TRANSPORT"
      },
      {
        id: "transport-services",
        description: "Transport Services",
        justification: "Transport for church events, outreaches, and conferences",
        total: 2500,
        bmcApprovals: 2000,
        difference: 500,
        category: "services",
        unit: "TRANSPORT"
      }
    ]
  }
];

// Calculate totals
export const BUDGET_SUMMARY = {
  totalBudget: BUDGET_CATEGORIES.reduce((sum, cat) => sum + cat.totalBudget, 0),
  totalAllocated: BUDGET_CATEGORIES.reduce((sum, cat) => sum + cat.allocated, 0),
  totalRemaining: BUDGET_CATEGORIES.reduce((sum, cat) => sum + cat.remaining, 0),
  categoriesCount: BUDGET_CATEGORIES.length
};

export const getBudgetByCategory = (categoryId: string): BudgetCategory | undefined => {
  return BUDGET_CATEGORIES.find(cat => cat.id === categoryId);
};

export const getBudgetByUnit = (unit: string): BudgetCategory[] => {
  return BUDGET_CATEGORIES.filter(cat => cat.unit === unit);
};