import { DeliveryStatusTypeEnum } from '@/backend/types/delivery';
import { OrderStatusTypeEnum } from '@/backend/types/order';
import { AppTabEnum, BusinessTypeEnum } from '@/backend/types/template';
import type { TemplateDefinitionType } from './definition-type';
import { MANAGER_TABS, OWNER_TABS, StaffTabs } from './role-tabs';

const SUPPLIER = {
  plumbing: 'Metro Plumbing Merchants',
  electrical: 'Spark Electrical Wholesale',
  timber: 'Northside Timber & Hardware',
};

export const TRADES: TemplateDefinitionType = {
  template: {
    type: BusinessTypeEnum.TRADES,
    name: 'Trades / agency',
    tagline: 'Materials in the depot and vans, jobs quoted, booked and completed on site.',
    labels: {
      item: 'Material', items: 'Materials', made: 'Job kit', madePlural: 'Job kits',
      order: 'Job', orders: 'Jobs', customer: 'Client', customers: 'Clients',
      delivery: 'Purchase order', deliveries: 'Purchase orders', supplier: 'Merchant', suppliers: 'Merchants',
      location: 'Shelf', locations: 'Depot & vans', consume: 'Log use', consumed: 'Used on job', vehicle: 'Van',
    },
    orderPrefix: 'JOB',
    deliveryPrefix: 'PO',
    orderFlow: [
      { status: OrderStatusTypeEnum.QUOTED, label: 'Quoted', action: null, reserves: false, consumeLines: false, consumeOnEnter: false, requiresAllDone: false, closed: false },
      { status: OrderStatusTypeEnum.SCHEDULED, label: 'Scheduled', action: 'Book job', reserves: true, consumeLines: false, consumeOnEnter: false, requiresAllDone: false, closed: false },
      { status: OrderStatusTypeEnum.IN_PROGRESS, label: 'In progress', action: 'Start job', reserves: true, consumeLines: true, consumeOnEnter: false, requiresAllDone: false, closed: false },
      { status: OrderStatusTypeEnum.DONE, label: 'Done', action: 'Complete job', reserves: false, consumeLines: false, consumeOnEnter: false, requiresAllDone: false, closed: true },
    ],
    roles: [
      { code: 'OWNER', label: 'Owner', tabs: OWNER_TABS },
      { code: 'MANAGER', label: 'Office manager', tabs: MANAGER_TABS },
      { code: 'TECHNICIAN', label: 'Technician', tabs: StaffTabs(AppTabEnum.ORDERS, AppTabEnum.CUSTOMERS, AppTabEnum.INVENTORY, AppTabEnum.LOCATIONS) },
      { code: 'APPRENTICE', label: 'Apprentice', tabs: StaffTabs(AppTabEnum.ORDERS, AppTabEnum.INVENTORY) },
    ],
    categories: [
      { code: 'PLUMBING', name: 'Plumbing' },
      { code: 'ELECTRICAL', name: 'Electrical' },
      { code: 'TIMBER', name: 'Timber & sheet' },
      { code: 'FIXINGS', name: 'Fixings & sealants' },
      { code: 'KITS', name: 'Job kits' },
      { code: 'SERVICES', name: 'Labour & fees' },
    ],
    units: ['ea', 'm', 'box', 'pk', 'hr'],
    zones: [
      { code: 'DEPOT', name: 'Depot shelves', levels: 3, bins: 3, levelLabel: 'Shelf', binLabel: 'Bay' },
      { code: 'VAN1', name: 'Van 1', levels: 2, bins: 1, levelLabel: 'Rack', binLabel: 'Slot' },
      { code: 'VAN2', name: 'Van 2', levels: 2, bins: 1, levelLabel: 'Rack', binLabel: 'Slot' },
      { code: 'SITE', name: 'Site store', levels: 1, bins: 1, levelLabel: 'Area', binLabel: 'Spot' },
    ],
    exclusiveLocations: false,
  },
  sample: {
    suppliers: [
      { name: SUPPLIER.plumbing, contact: 'Gary Holt', email: 'trade@metroplumbing.example', phone: '+1 602 555 0161', leadDays: 1 },
      { name: SUPPLIER.electrical, contact: 'Nina Shah', email: 'counter@sparkwholesale.example', phone: '+1 602 555 0162', leadDays: 2 },
      { name: SUPPLIER.timber, contact: 'Bill Carter', email: 'yard@northside.example', phone: '+1 602 555 0163', leadDays: 2 },
    ],
    customers: [
      { name: 'Harris Family', email: 'jen.harris@example.com', phone: '+1 602 555 0181', address: '14 Elm Court, Tempe' },
      { name: 'Bayview Apartments', email: 'strata@bayview.example', phone: '+1 602 555 0182', address: '300 Bay Rd, Phoenix', notes: 'Strata manager: K. Lee' },
      { name: 'Greenway Café', email: 'owner@greenway.example', phone: '+1 602 555 0183', address: '7 Mill Ave, Tempe' },
      { name: 'Dr. Ortiz Dental', email: 'admin@ortizdental.example', phone: '+1 602 555 0184', address: '88 Grove St, Mesa' },
      { name: 'Oakridge Primary School', email: 'facilities@oakridge.example', phone: '+1 602 555 0185', address: '1 School Ln, Chandler' },
    ],
    items: [
      { sku: 'PLB-101', name: 'Copper pipe 15mm', category: 'PLUMBING', unit: 'm', onHand: 180, reorderLevel: 60, cost: 6.4, price: 11, location: 'DEPOT-1-1', supplier: SUPPLIER.plumbing },
      { sku: 'PLB-102', name: 'Copper elbow 15mm', category: 'PLUMBING', unit: 'ea', onHand: 120, reorderLevel: 50, cost: 1.1, price: 2.5, location: 'DEPOT-1-2', supplier: SUPPLIER.plumbing },
      { sku: 'PLB-103', name: 'Compression fitting 15mm', category: 'PLUMBING', unit: 'ea', onHand: 35, reorderLevel: 40, cost: 2.2, price: 4.8, location: 'DEPOT-1-3', supplier: SUPPLIER.plumbing },
      { sku: 'PLB-104', name: 'Kitchen mixer tap', category: 'PLUMBING', unit: 'ea', onHand: 4, reorderLevel: 3, cost: 68, price: 129, location: 'DEPOT-2-1', supplier: SUPPLIER.plumbing },
      { sku: 'PLB-105', name: 'Hot water cylinder 180L', category: 'PLUMBING', unit: 'ea', onHand: 1, reorderLevel: 1, cost: 640, price: 980, location: 'SITE', supplier: SUPPLIER.plumbing },
      { sku: 'PLB-106', name: 'PTFE thread tape', category: 'PLUMBING', unit: 'ea', onHand: 60, reorderLevel: 20, cost: 0.8, price: 2, location: 'VAN1-1', supplier: SUPPLIER.plumbing },
      { sku: 'ELC-201', name: 'Twin & earth cable 2.5mm', category: 'ELECTRICAL', unit: 'm', onHand: 400, reorderLevel: 150, cost: 1.05, price: 2.2, location: 'DEPOT-2-2', supplier: SUPPLIER.electrical },
      { sku: 'ELC-202', name: 'Double power outlet', category: 'ELECTRICAL', unit: 'ea', onHand: 28, reorderLevel: 20, cost: 7.5, price: 16, location: 'DEPOT-2-3', supplier: SUPPLIER.electrical },
      { sku: 'ELC-203', name: 'LED downlight', category: 'ELECTRICAL', unit: 'ea', onHand: 0, reorderLevel: 24, cost: 9.8, price: 24, location: 'DEPOT-3-1', supplier: SUPPLIER.electrical },
      { sku: 'ELC-204', name: 'RCD safety switch', category: 'ELECTRICAL', unit: 'ea', onHand: 6, reorderLevel: 4, cost: 42, price: 95, location: 'DEPOT-3-2', supplier: SUPPLIER.electrical },
      { sku: 'ELC-205', name: 'Junction box', category: 'ELECTRICAL', unit: 'ea', onHand: 45, reorderLevel: 20, cost: 1.9, price: 4.5, location: 'VAN2-1', supplier: SUPPLIER.electrical },
      { sku: 'TMB-301', name: 'Treated pine 90x45', category: 'TIMBER', unit: 'm', onHand: 96, reorderLevel: 40, cost: 4.2, price: 8.5, location: 'DEPOT-3-3', supplier: SUPPLIER.timber },
      { sku: 'TMB-302', name: 'Plywood sheet 12mm', category: 'TIMBER', unit: 'ea', onHand: 14, reorderLevel: 6, cost: 38, price: 62, location: 'SITE', supplier: SUPPLIER.timber },
      { sku: 'FIX-401', name: 'Screws 8g x 50mm (200)', category: 'FIXINGS', unit: 'box', onHand: 22, reorderLevel: 10, cost: 9, price: 18, location: 'VAN1-2', supplier: SUPPLIER.timber },
      { sku: 'FIX-402', name: 'Wall plugs (100)', category: 'FIXINGS', unit: 'pk', onHand: 30, reorderLevel: 10, cost: 4.5, price: 9, location: 'VAN2-2', supplier: SUPPLIER.timber },
      { sku: 'FIX-403', name: 'Silicone sealant', category: 'FIXINGS', unit: 'ea', onHand: 8, reorderLevel: 12, cost: 6.2, price: 12.5, location: 'VAN1-1', supplier: SUPPLIER.plumbing },
      { sku: 'KIT-01', name: 'Tap replacement kit', category: 'KITS', unit: 'kit', kind: 'MADE', reorderLevel: 1, cost: 0, price: 189,
        components: [['PLB-104', 1], ['PLB-103', 2], ['PLB-106', 1], ['FIX-403', 1]] },
      { sku: 'KIT-02', name: 'Power point install kit', category: 'KITS', unit: 'kit', kind: 'MADE', reorderLevel: 2, cost: 0, price: 79,
        components: [['ELC-202', 1], ['ELC-201', 8], ['ELC-205', 1]] },
      { sku: 'KIT-03', name: 'Downlight install (6)', category: 'KITS', unit: 'kit', kind: 'MADE', reorderLevel: 1, cost: 0, price: 249,
        components: [['ELC-203', 6], ['ELC-201', 15], ['ELC-205', 2]] },
      { sku: 'SRV-01', name: 'Labour', category: 'SERVICES', unit: 'hr', kind: 'SERVICE', reorderLevel: 0, cost: 0, price: 95 },
      { sku: 'SRV-02', name: 'Call-out fee', category: 'SERVICES', unit: 'ea', kind: 'SERVICE', reorderLevel: 0, cost: 0, price: 65 },
    ],
    orders: [
      { number: 'JOB-5101', customer: 'Harris Family', status: OrderStatusTypeEnum.QUOTED, dueDays: 5, dueHour: 9, createdMinsAgo: 600,
        lines: [['KIT-01', 1, 0], ['SRV-01', 2, 0], ['SRV-02', 1, 0]] },
      { number: 'JOB-5102', customer: 'Bayview Apartments', status: OrderStatusTypeEnum.SCHEDULED, dueDays: 1, dueHour: 8, createdMinsAgo: 2900,
        lines: [['KIT-02', 4, 0], ['SRV-01', 6, 0]] },
      { number: 'JOB-5103', customer: 'Greenway Café', status: OrderStatusTypeEnum.IN_PROGRESS, dueDays: 0, dueHour: 15, createdMinsAgo: 4300,
        lines: [['PLB-101', 12, 8], ['PLB-102', 10, 6], ['PLB-103', 6, 0], ['SRV-01', 5, 0]] },
      { number: 'JOB-5104', customer: 'Dr. Ortiz Dental', status: OrderStatusTypeEnum.QUOTED, dueDays: 3, dueHour: 10, createdMinsAgo: 1400,
        lines: [['KIT-03', 1, 0], ['SRV-01', 4, 0]] },
      { number: 'JOB-5100', customer: 'Oakridge Primary School', status: OrderStatusTypeEnum.DONE, dueDays: -2, dueHour: 9, createdMinsAgo: 7200, closedMinsAgo: 2700,
        lines: [['ELC-204', 2, 2], ['SRV-01', 6, 6]] },
      { number: 'JOB-5098', customer: 'Bayview Apartments', status: OrderStatusTypeEnum.DONE, dueDays: 0, dueHour: 8, createdMinsAgo: 5000, closedMinsAgo: 150,
        lines: [['FIX-403', 2, 2], ['SRV-01', 3, 3], ['SRV-02', 1, 1]] },
    ],
    deliveries: [
      { number: 'PO-7001', supplier: SUPPLIER.electrical, vehicle: 'Courier', reference: 'SPK-44120', dueDays: 0, dueHour: 13, dueMin: 0, status: DeliveryStatusTypeEnum.IN_TRANSIT,
        lines: [['ELC-203', 48], ['ELC-202', 20]] },
      { number: 'PO-7002', supplier: SUPPLIER.plumbing, vehicle: 'Pickup · Van 1', reference: 'MPM-9910', dueDays: 1, dueHour: 7, dueMin: 30, status: DeliveryStatusTypeEnum.SCHEDULED,
        lines: [['PLB-103', 40], ['FIX-403', 24]] },
      { number: 'PO-7000', supplier: SUPPLIER.timber, vehicle: 'Yard truck', reference: 'NT-3301', dueDays: -1, dueHour: 11, dueMin: 0, status: DeliveryStatusTypeEnum.RECEIVED,
        lines: [['TMB-301', 60]] },
    ],
  },
};
