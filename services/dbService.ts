
import { VehicleRecord, VehicleType } from '../types';
import { INITIAL_VEHICLES } from '../constants';

const STORAGE_KEY = 'autotrack_db_mock';

/**
 * DbService simulates a database connection.
 * In a production environment, these methods would perform 
 * fetch() calls to a Java/Spring Boot REST API connected to MySQL.
 */
export const DbService = {
  // Simulate network latency
  delay: (ms: number = 500) => new Promise(res => setTimeout(res, ms)),

  getVehicles: async (): Promise<VehicleRecord[]> => {
    await DbService.delay(800);
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_VEHICLES));
      return INITIAL_VEHICLES;
    }
    return JSON.parse(data);
  },

  saveVehicle: async (vehicle: VehicleRecord): Promise<void> => {
    await DbService.delay(1000);
    const vehicles = await DbService.getVehicles();
    const updated = [...vehicles, vehicle];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  deleteVehicle: async (id: string): Promise<void> => {
    await DbService.delay(600);
    const vehicles = await DbService.getVehicles();
    const updated = vehicles.filter(v => v.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  updateVehicle: async (id: string, updates: Partial<VehicleRecord>): Promise<void> => {
    await DbService.delay(800);
    const vehicles = await DbService.getVehicles();
    const updated = vehicles.map(v => v.id === id ? { ...v, ...updates } : v);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }
};
