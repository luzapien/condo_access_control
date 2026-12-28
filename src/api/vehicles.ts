import type { QueryData } from "@supabase/supabase-js";
import { supabase } from "../supabase/client";

export const getVehiclesWithHousesQuery = () => 
  supabase.from("vehicles").select(`
    id,
    license_plate,
    brand,
    model,
    color,
    vehicle_type,
    visitor_name,
    created_at,
    houses (
      house_number,
      owner,
      phone
    )
  `);

export type VehiclesWithHouses = QueryData<ReturnType<typeof getVehiclesWithHousesQuery>>;
export type VehicleWithHouse = VehiclesWithHouses[number];
