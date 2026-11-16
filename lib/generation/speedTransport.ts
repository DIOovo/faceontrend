export const SPEED_TRANSPORTS = [
  ["photo", "Use my photo", "the exact vehicle or moving subject depicted in @Image1"],
  ["car", "Car", "a car"], ["sports-car", "Sports car", "a sports car"],
  ["suv", "SUV", "an SUV"], ["pickup", "Pickup truck", "a pickup truck"],
  ["truck", "Truck", "a truck"], ["bus", "Bus", "a bus"],
  ["motorcycle", "Motorcycle", "a motorcycle with a naturally seated rider"],
  ["scooter", "Scooter", "a scooter with a naturally seated rider"],
  ["bicycle", "Bicycle", "a bicycle propelled by a naturally positioned pedaling rider"],
  ["ebike", "Electric bike", "an electric bicycle with a rider"],
  ["tractor", "Tractor", "a tractor"], ["gokart", "Go-kart", "a go-kart with a driver"],
  ["atv", "ATV", "an ATV with a rider"], ["skateboard", "Skateboard", "a skateboard with a balanced rider"],
  ["roller-skates", "Roller skates", "a person moving on roller skates"],
  ["wheelchair", "Wheelchair", "a person using a wheelchair"],
  ["horse", "Horse", "a running horse, with a rider only if present in the uploaded photo"],
  ["broom", "Flying broomstick", "a flying broomstick carrying a rider just above the road"],
  ["magic-carpet", "Flying carpet", "a flying carpet carrying its rider above the road"],
  ["running", "Running on foot", "the uploaded person running on foot, with no vehicle"],
] as const;
export type SpeedTransport = typeof SPEED_TRANSPORTS[number][0];
export function parseSpeedTransport(templateId: string, value: unknown): SpeedTransport | null {
  if (templateId !== "need-for-speed-ai") {
    if (value != null && value !== "") throw new Error("TRANSPORT_NOT_SUPPORTED");
    return null;
  }
  const id = value == null || value === "" ? "photo" : value;
  if (!SPEED_TRANSPORTS.some(option => option[0] === id)) throw new Error("INVALID_TRANSPORT");
  return id as SpeedTransport;
}
export function withSpeedTransport<T extends {id: string; wan3Prompt: string}>(template: T, value: unknown): T {
  const id = parseSpeedTransport(template.id, value);
  if (!id) return template;
  const option = SPEED_TRANSPORTS.find(option => option[0] === id)!;
  return {...template, wan3Prompt: `${template.wan3Prompt} Selected transport: ${option[1]}. Replace the source black Mustang with ${option[2]}. Use @Image1 for recognizable visual details of the replacement. Adapt propulsion, contact with the road, posture and turning to the selected mode: wheels rotate for vehicles, riders pedal bicycles, runners use alternating strides, flying objects hover naturally. Do not put a car body or car wheels on a runner, animal or flying object. Never retain the original black Mustang in any shot. If a rider or driver is needed but not supplied, create a new fictional person; never copy a source person.`};
}
