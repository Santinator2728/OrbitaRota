import { droneFly } from './droneFly.js';

// Drone Controller (only one state)
export const droneController = {
  states: { fly: droneFly },
  parameters: {},
  transitions: [],
};
