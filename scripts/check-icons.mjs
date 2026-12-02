import * as L from 'lucide-react';

const icons = [
  'LayoutDashboard',
  'Boxes',
  'Monitor',
  'Laptop',
  'Server',
  'Printer',
  'Network',
  'Cpu',
  'MemoryStick',
  'HardDrive',
  'Building2',
  'MapPin',
  'UsersRound',
  'Wrench',
  'ClipboardList',
  'Handshake',
  'ArrowLeftRight',
  'ClipboardCheck',
  'QrCode',
  'AppWindow',
  'KeyRound',
  'Activity',
  'ShieldCheck',
  'History',
  'ChartNoAxesCombined',
  'Bell',
  'Settings2',
];

const missing = icons.filter((name) => !(name in L));
console.log(`LUCIDE_TOTAL: ${icons.length}, MISSING: ${JSON.stringify(missing)}`);
if (missing.length > 0) {
  process.exit(1);
}
