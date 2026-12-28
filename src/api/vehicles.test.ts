import { beforeEach, describe, expect, it, vi } from "vitest";

const { from, select } = vi.hoisted(() => {
  const select = vi.fn();
  const from = vi.fn(() => ({ select }));
  return { from, select };
});

vi.mock("../supabase/client", () => ({ supabase: { from } }));

import { getVehiclesWithHousesQuery } from "./vehicles";

describe("getVehiclesWithHousesQuery", () => {
  beforeEach(() => {
    from.mockClear();
    select.mockReset();
  });

  it("queries the vehicles table joined with the owning house", () => {
    getVehiclesWithHousesQuery();

    expect(from).toHaveBeenCalledWith("vehicles");
    const columns = select.mock.calls[0][0].replace(/\s+/g, " ").trim();
    expect(columns).toBe(
      "id, license_plate, brand, model, color, vehicle_type, visitor_name, created_at, houses ( house_number, owner, phone )",
    );
  });

  it("builds a fresh query on every call so filters don't leak between searches", () => {
    const first = {};
    const second = {};
    select.mockReturnValueOnce(first).mockReturnValueOnce(second);

    expect(getVehiclesWithHousesQuery()).toBe(first);
    expect(getVehiclesWithHousesQuery()).toBe(second);
    expect(from).toHaveBeenCalledTimes(2);
  });
});
