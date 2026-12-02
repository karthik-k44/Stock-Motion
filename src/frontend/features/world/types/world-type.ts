import type { BadgeTone } from '@/frontend/components/badge';
import type { IconName } from '@/frontend/components/icon';
import type { TemplateResponseType } from '@/frontend/features/businesses/types';
import type { DashboardResponseType } from '@/frontend/features/dashboard/types';
import type { DeliveryResponseType } from '@/frontend/features/deliveries/types';
import type { ItemResponseType, StockStatusTypeEnum } from '@/frontend/features/inventory/types';
import type { LocationResponseType } from '@/frontend/features/locations/types';
import type { OrderResponseType } from '@/frontend/features/orders/types';

/** Everything the world can read: the business's own records, nothing else. Live: re-read whenever the data refreshes. */
export type WorldContextType = {
  dashboard: DashboardResponseType;
  locations: LocationResponseType[];
  orders: OrderResponseType[];
  deliveries: DeliveryResponseType[];
  items: ItemResponseType[];
  template: TemplateResponseType;
  currency: string;
};

export type WorldStatType = {
  label: string;
  value: number;
  format?: 'number' | 'money';
  suffix?: string;
  tone?: 'good' | 'warning' | 'critical';
};

export type WorldToneType = BadgeTone;

export type WorldTagType = { text: string; tone: WorldToneType };

export type WorldSelectionType =
  | { kind: 'object'; id: string }
  | { kind: 'delivery'; number: string }
  | { kind: 'order'; number: string }
  | { kind: 'item'; sku: string };

export type XZType = [number, number];

export type WorldObjectSpecType = {
  id: string;
  label: string;
  short: string;
  kind: string;
  icon: IconName;
  /** The storage zone this object stands for (its shelves show that zone's real stock) */
  zone?: string;
  /** Records of this kind belong to this object: selecting one highlights it */
  handles?: 'deliveries' | 'orders';
  /** Tracker tabs this object matters to; its tag stays bright while one of them is open */
  tabs?: WorldTrackerTabType[];
  tag: (ctx: WorldContextType) => WorldTagType;
  stats: (ctx: WorldContextType) => WorldStatType[];
  /** A warning shown in the inspector, and a dashed red ring around the object */
  alert?: (ctx: WorldContextType) => string | null;
  link?: { label: string; to: string };
};

export type WorldLayoutType = {
  objects: WorldObjectSpecType[];
  scene: (ctx: WorldContextType, team: string[]) => IsoSceneType;
};

export type BoxType = { x: number; z: number; w: number; d: number; h: number; c: string; y: number };

export type IsoGroupType = { id: string | null; parts: BoxType[] };

export type DirType = 'x+' | 'x-' | 'z+' | 'z-';

export type SlotStatusType = 'ok' | 'low' | 'out' | 'empty';

export type IsoMoverType = {
  key: string;
  path: XZType[];
  speed: number;
  /** `wrap`: drives off one end and comes back at the start (vehicles); `bounce` (default): there and back (people) */
  mode?: 'wrap' | 'bounce';
  offset: number;
  build: (dir: DirType) => BoxType[];
  /** Selecting it opens this record; its tag shows `tag` */
  select?: WorldSelectionType;
  tag?: { short: string; text: string; tone: WorldToneType };
  tagY?: number;
};

export type IsoHotspotType = { id: string; rect: [number, number, number, number]; tagAt: [number, number, number] };

export type IsoPinType = { key: string; at: [number, number, number]; tone: 'critical' | 'primary'; tab: WorldTrackerTabType };

export type IsoSceneType = {
  size: XZType;
  label: string;
  ground: BoxType[];
  groups: IsoGroupType[];
  movers: IsoMoverType[];
  hotspots: IsoHotspotType[];
  pins: IsoPinType[];
  /** Objects that stand for one record (a door with its delivery): clicking opens the record */
  links: Record<string, WorldSelectionType>;
  /** The object that holds a record (`delivery:DLV-2041` → `door-1`), for the highlight ring */
  owners: Record<string, string>;
};

export type WorldBinType = { code: string; status: StockStatusTypeEnum | 'EMPTY'; label: string };

export type WorldFactType = { key: string; label: string; value: string; tone?: WorldToneType; select?: WorldSelectionType };

export type WorldActionType = { label: string; primary?: boolean } & ({ to: string } | { item: string });

export type WorldInspectorType = {
  icon: IconName;
  eyebrow: string;
  title: string;
  subtitle: string;
  status: { label: string; tone: WorldToneType; note?: string } | null;
  progress: { value: number; max: number; label: string } | null;
  bins: { columns: number; cells: WorldBinType[] } | null;
  alert: string | null;
  stats: WorldStatType[];
  facts: WorldFactType[];
  emptyFacts?: string;
  actions: WorldActionType[];
};

export type WorldKpiType = {
  key: string;
  label: string;
  value: number;
  format: 'number' | 'money';
  icon: IconName;
  tone: WorldToneType;
  chip: { text: string; tone: WorldToneType } | null;
  sub: string;
};

export type WorldTrackerTabType = 'deliveries' | 'orders' | 'alerts';

export type WorldRowType = {
  key: string;
  select: WorldSelectionType;
  id: string;
  where: string;
  text: string;
  status: { label: string; tone: WorldToneType };
  note: string;
  progress: { value: number; max: number } | null;
};

/** How the scene is viewed: zoom 1 = whole world, quarter turns, pan in px at that zoom. */
export type ViewType = { zoom: number; turns: number; pan: XZType };

export type CameraCommandType = 'zoomIn' | 'zoomOut' | 'rotateLeft' | 'rotateRight' | 'reset';

export type InsetsType = { top: number; right: number; bottom: number; left: number };
