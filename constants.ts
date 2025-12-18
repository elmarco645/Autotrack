
import { VehicleRecord, VehicleType } from './types';

export const INITIAL_VEHICLES: VehicleRecord[] = [
  {
    id: '1',
    plateNumber: 'KAB 123X',
    vin: '1HGCM82633A',
    type: VehicleType.CAR,
    model: 'Toyota Camry',
    year: 2022,
    color: 'Silver',
    ownerName: 'Curtis Wekullo',
    history: {
      damages: ['Minor scratch on rear bumper'],
      fixes: ['Annual service completed May 2023'],
      legalIssues: []
    },
    registrationDate: '2022-01-15'
  },
  {
    id: '2',
    plateNumber: 'KCD 456Y',
    vin: 'JH4FA115X4C',
    type: VehicleType.MOTORCYCLE,
    model: 'Honda CB500X',
    year: 2021,
    color: 'Red',
    ownerName: 'Ruth Atieno',
    history: {
      damages: [],
      fixes: ['Oil change Oct 2023'],
      legalIssues: ['Speeding ticket July 2022']
    },
    registrationDate: '2021-06-20'
  },
  {
    id: '3',
    plateNumber: 'SHIP-9912',
    vin: 'IMO-1234567',
    type: VehicleType.SHIP,
    model: 'Yamaha 242X',
    year: 2023,
    color: 'White/Blue',
    ownerName: 'Marine Logistics Ltd',
    history: {
      damages: [],
      fixes: ['Hull cleaning June 2023'],
      legalIssues: []
    },
    registrationDate: '2023-03-10'
  }
];
