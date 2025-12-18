
export enum VehicleType {
  CAR = 'Car',
  MOTORCYCLE = 'Motorcycle',
  BICYCLE = 'Bicycle',
  SHIP = 'Ship'
}

export interface VehicleRecord {
  id: string;
  plateNumber: string;
  vin: string;
  type: VehicleType;
  model: string;
  year: number;
  color: string;
  ownerName: string;
  history: {
    damages: string[];
    fixes: string[];
    legalIssues: string[];
  };
  registrationDate: string;
}

export interface SystemStats {
  totalVehicles: number;
  byType: { name: string; value: number }[];
  recentActivity: number;
}
