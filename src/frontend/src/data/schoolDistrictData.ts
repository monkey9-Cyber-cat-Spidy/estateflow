// School district data extracted from PropertyDetailsPage.tsx
// Covers major US markets + fallback for unlisted cities.

export type SchoolEntry = {
  name: string;
  type: "elementary" | "middle" | "high";
  rating: number;
};

export type DistrictData = {
  districtName: string;
  overallRating: number;
  schools: SchoolEntry[];
};

const SCHOOL_DISTRICT_MAP: Record<string, DistrictData> = {
  "New York": {
    districtName: "Manhattan Unified SD",
    overallRating: 8,
    schools: [
      { name: "PS 87", type: "elementary", rating: 9 },
      { name: "MS 44", type: "middle", rating: 8 },
      { name: "Stuyvesant HS", type: "high", rating: 10 },
    ],
  },
  "Los Angeles": {
    districtName: "LAUSD West",
    overallRating: 7,
    schools: [
      { name: "Westside Elementary", type: "elementary", rating: 8 },
      { name: "Lincoln Middle", type: "middle", rating: 7 },
      { name: "Venice High", type: "high", rating: 7 },
    ],
  },
  Chicago: {
    districtName: "Chicago PS District 299",
    overallRating: 6,
    schools: [
      { name: "Lincoln Elem", type: "elementary", rating: 7 },
      { name: "Franklin Middle", type: "middle", rating: 6 },
      { name: "Lincoln Park HS", type: "high", rating: 8 },
    ],
  },
  "San Francisco": {
    districtName: "SFUSD",
    overallRating: 8,
    schools: [
      { name: "Alvarado Elem", type: "elementary", rating: 9 },
      { name: "Aptos Middle", type: "middle", rating: 8 },
      { name: "Lowell HS", type: "high", rating: 10 },
    ],
  },
  Phoenix: {
    districtName: "Paradise Valley USD",
    overallRating: 7,
    schools: [
      { name: "Desert Sage Elem", type: "elementary", rating: 8 },
      { name: "Mountainside Middle", type: "middle", rating: 7 },
      { name: "Pinnacle HS", type: "high", rating: 8 },
    ],
  },
  Miami: {
    districtName: "Miami-Dade County PS",
    overallRating: 6,
    schools: [
      { name: "Coconut Grove Elem", type: "elementary", rating: 7 },
      { name: "Ponce De Leon Middle", type: "middle", rating: 6 },
      { name: "Coral Gables HS", type: "high", rating: 8 },
    ],
  },
  Boston: {
    districtName: "Boston PS",
    overallRating: 7,
    schools: [
      { name: "Quincy Elem", type: "elementary", rating: 8 },
      { name: "Patrick O'Hearn Middle", type: "middle", rating: 7 },
      { name: "Boston Latin HS", type: "high", rating: 9 },
    ],
  },
  Seattle: {
    districtName: "Seattle PS",
    overallRating: 8,
    schools: [
      { name: "Lowell Elem", type: "elementary", rating: 9 },
      { name: "Hamilton Middle", type: "middle", rating: 8 },
      { name: "Garfield HS", type: "high", rating: 9 },
    ],
  },
  Austin: {
    districtName: "Austin ISD",
    overallRating: 7,
    schools: [
      { name: "Barton Hills Elem", type: "elementary", rating: 8 },
      { name: "O. Henry Middle", type: "middle", rating: 7 },
      { name: "Austin HS", type: "high", rating: 8 },
    ],
  },
  Denver: {
    districtName: "Denver Public Schools",
    overallRating: 7,
    schools: [
      { name: "Bromwell Elem", type: "elementary", rating: 8 },
      { name: "Merrill Middle", type: "middle", rating: 7 },
      { name: "East HS", type: "high", rating: 8 },
    ],
  },
};

const FALLBACK_DISTRICT: DistrictData = {
  districtName: "Local School District",
  overallRating: 7,
  schools: [
    { name: "Local Elementary", type: "elementary", rating: 7 },
    { name: "Local Middle School", type: "middle", rating: 7 },
    { name: "Local High School", type: "high", rating: 7 },
  ],
};

export function getSchoolDistrictData(city: string): DistrictData {
  return SCHOOL_DISTRICT_MAP[city] ?? FALLBACK_DISTRICT;
}
