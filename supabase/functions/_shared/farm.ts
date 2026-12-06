import { list, optionalText, record, requireText } from "./validate.ts";

export type MarketDay = { name: string; day: string; hours: string; stall?: string };
export type FarmContext = {
  farm: { name: string; owner?: string; location?: string; description?: string };
  markets: MarketDay[];
  nextMarket?: string;
};

export function readFarmContext(body: Record<string, unknown>): FarmContext {
  const farm = record(body.farm, "farm");
  return {
    farm: {
      name: requireText(farm.name, "farm.name", 120),
      owner: optionalText(farm.owner, "farm.owner", 120),
      location: optionalText(farm.location, "farm.location", 120),
      description: optionalText(farm.description, "farm.description", 600),
    },
    markets: list(body.markets, "markets", 10).map((value, index) => {
      const market = record(value, `markets[${index}]`);
      return {
        name: requireText(market.name, `markets[${index}].name`, 120),
        day: requireText(market.day, `markets[${index}].day`, 20),
        hours: requireText(market.hours, `markets[${index}].hours`, 40),
        stall: optionalText(market.stall, `markets[${index}].stall`, 40),
      };
    }),
    nextMarket: optionalText(body.nextMarket, "nextMarket", 160),
  };
}

export function describeFarm({ farm, markets, nextMarket }: FarmContext): string {
  const identity = [farm.name, farm.owner && `owner ${farm.owner}`, farm.location].filter(Boolean).join(", ");
  const marketLines = markets.map(m => `- ${m.name}, ${m.day} ${m.hours}${m.stall ? `, stall ${m.stall}` : ""}`);
  return [
    `Farm: ${identity}`,
    farm.description && `About the farm: ${farm.description}`,
    marketLines.length ? `Market days:\n${marketLines.join("\n")}` : "Market days: none listed",
    nextMarket && `Next market: ${nextMarket}`,
  ].filter(Boolean).join("\n");
}
