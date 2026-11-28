import { stay } from "./stay";
import { host } from "./host";
import { policy } from "./policy";
import { dateRange } from "./objects/date-range";
import { stayLocation } from "./objects/stay-location";
import { stayPhoto } from "./objects/stay-photo";

export const schemaTypes = [
  stay,
  host,
  policy,
  dateRange,
  stayLocation,
  stayPhoto,
];
