// How the delivery address form looks and is checked for each country, like big shops do it:
// the right name for each part ("ZIP code", "Postcode", "Eircode"), a list of states where that helps,
// and postcode checks. Used by the form in the browser AND re-checked on the server.

export const COUNTRY_CODES = {
  "Algeria": "DZ",
  "Angola": "AO",
  "Argentina": "AR",
  "Australia": "AU",
  "Austria": "AT",
  "Bahrain": "BH",
  "Belgium": "BE",
  "Benin": "DY",
  "Botswana": "BW",
  "Brazil": "BR",
  "Bulgaria": "BG",
  "Burkina Faso": "HV",
  "Cameroon": "CM",
  "Canada": "CA",
  "Chile": "CL",
  "China": "CN",
  "Colombia": "CO",
  "Croatia": "HR",
  "Cyprus": "CY",
  "Czech Republic": "CZ",
  "Côte d'Ivoire": "CI",
  "Denmark": "DK",
  "Egypt": "EG",
  "Estonia": "EE",
  "Ethiopia": "ET",
  "Finland": "FI",
  "France": "FX",
  "Gabon": "GA",
  "Gambia": "GM",
  "Germany": "DE",
  "Ghana": "GH",
  "Greece": "GR",
  "Hong Kong": "HK",
  "Hungary": "HU",
  "Iceland": "IS",
  "India": "IN",
  "Indonesia": "ID",
  "Ireland": "IE",
  "Israel": "IL",
  "Italy": "IT",
  "Jamaica": "JM",
  "Japan": "JP",
  "Jordan": "JO",
  "Kenya": "KE",
  "Kuwait": "KW",
  "Latvia": "LV",
  "Lebanon": "LB",
  "Liberia": "LR",
  "Lithuania": "LT",
  "Luxembourg": "LU",
  "Malawi": "MW",
  "Malaysia": "MY",
  "Mali": "ML",
  "Malta": "MT",
  "Mauritius": "MU",
  "Mexico": "MX",
  "Morocco": "MA",
  "Mozambique": "MZ",
  "Namibia": "NA",
  "Netherlands": "NL",
  "New Zealand": "NZ",
  "Niger": "NE",
  "Nigeria": "NG",
  "Norway": "NO",
  "Oman": "OM",
  "Pakistan": "PK",
  "Philippines": "PH",
  "Poland": "PL",
  "Portugal": "PT",
  "Qatar": "QA",
  "Romania": "RO",
  "Rwanda": "RW",
  "Saudi Arabia": "SA",
  "Senegal": "SN",
  "Sierra Leone": "SL",
  "Singapore": "SG",
  "Slovakia": "SK",
  "Slovenia": "SI",
  "South Africa": "ZA",
  "South Korea": "KR",
  "Spain": "ES",
  "Sweden": "SE",
  "Switzerland": "CH",
  "Tanzania": "TZ",
  "Thailand": "TH",
  "Togo": "TG",
  "Trinidad and Tobago": "TT",
  "Tunisia": "TN",
  "Turkey": "TR",
  "Uganda": "UG",
  "Ukraine": "UA",
  "United Arab Emirates": "AE",
  "United Kingdom": "UK",
  "United States": "US",
  "Vietnam": "VN",
  "Zambia": "ZM",
  "Zimbabwe": "ZW"
};

const POSTCODE_ANY = { label: "Postcode", required: true, pattern: /^[A-Za-z0-9][A-Za-z0-9 -]{1,11}$/, example: "", message: "Check the postcode" };

// region: the state/province part. options = pick from a list. required = must be filled.
// postcode: null when the country doesn't use one. before = postcode comes before the city.
const FORMATS = {
  "United States": {
    region: { label: "State", options: ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"], required: true },
    city: { label: "City", placeholder: "e.g. Houston" },
    postcode: { label: "ZIP code", required: true, pattern: /^\d{5}(-\d{4})?$/, example: "77002", message: "Enter a 5-digit ZIP code, like 77002" },
    street: "e.g. 1600 Main Street",
    address2: "Apartment, suite or unit",
  },
  Canada: {
    region: { label: "Province or territory", options: ["Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador", "Northwest Territories", "Nova Scotia", "Nunavut", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan", "Yukon"], required: true },
    city: { label: "City", placeholder: "e.g. Toronto" },
    postcode: { label: "Postal code", required: true, upper: true, pattern: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, example: "M5V 2T6", message: "Enter a postal code like M5V 2T6" },
    street: "e.g. 290 Bremner Boulevard",
    address2: "Apartment, suite or unit",
  },
  "United Kingdom": {
    region: { label: "County", required: true, placeholder: "e.g. Greater Manchester" },
    city: { label: "Town or city", placeholder: "e.g. Manchester" },
    postcode: { label: "Postcode", required: true, upper: true, pattern: /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/, example: "M1 1AE", message: "Enter a UK postcode, like M1 1AE" },
    street: "e.g. 12 Baker Street",
    address2: "Flat, house name or building",
  },
  Ireland: {
    region: { label: "County", options: ["Carlow", "Cavan", "Clare", "Cork", "Donegal", "Dublin", "Galway", "Kerry", "Kildare", "Kilkenny", "Laois", "Leitrim", "Limerick", "Longford", "Louth", "Mayo", "Meath", "Monaghan", "Offaly", "Roscommon", "Sligo", "Tipperary", "Waterford", "Westmeath", "Wexford", "Wicklow"], required: true },
    city: { label: "Town or city", placeholder: "e.g. Swords" },
    postcode: { label: "Eircode", required: true, upper: true, pattern: /^[A-Za-z]\d[\dWw]\s?[A-Za-z\d]{4}$/, example: "D02 X285", message: "Enter an Eircode like D02 X285" },
    street: "e.g. 5 Main Street",
    address2: "Apartment, house name or estate",
  },
  Australia: {
    region: { label: "State or territory", options: ["Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland", "South Australia", "Tasmania", "Victoria", "Western Australia"], required: true },
    city: { label: "Suburb", placeholder: "e.g. Parramatta" },
    postcode: { label: "Postcode", required: true, pattern: /^\d{4}$/, example: "2150", message: "Enter a 4-digit postcode, like 2150" },
    street: "e.g. 10 George Street",
    address2: "Unit, level or building",
  },
  Nigeria: {
    region: { label: "State", options: ["Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "Federal Capital Territory", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"], required: true },
    city: { label: "City or area", placeholder: "e.g. Ikeja" },
    postcode: null,
    street: "e.g. 12 Allen Avenue",
    address2: "Estate, building or a landmark",
  },
  Ghana: {
    region: { label: "Region", options: ["Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East", "Northern", "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North"], required: true },
    city: { label: "City or town", placeholder: "e.g. East Legon" },
    postcode: { label: "GhanaPost GPS address", required: true, upper: true, pattern: /^[A-Za-z]{2}-?\d{3,4}-?\d{3,4}$/, example: "GA-123-4567", message: "Enter a GPS address like GA-123-4567" },
    street: "e.g. 7 Boundary Road",
    address2: "House name, building or a landmark",
  },
  "South Africa": {
    region: { label: "Province", options: ["Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo", "Mpumalanga", "North West", "Northern Cape", "Western Cape"], required: true },
    city: { label: "City or suburb", placeholder: "e.g. Sandton" },
    postcode: { label: "Postal code", required: true, pattern: /^\d{4}$/, example: "2196", message: "Enter a 4-digit postal code, like 2196" },
    street: "e.g. 10 Rivonia Road",
    address2: "Unit, complex or building",
  },
  "United Arab Emirates": {
    region: { label: "Emirate", options: ["Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain"], required: true },
    city: { label: "Area", placeholder: "e.g. Dubai Marina" },
    postcode: null,
    street: "e.g. Building 4, Al Marsa Street",
    address2: "Apartment or villa number",
  },
  Germany: {
    region: null,
    city: { label: "City", placeholder: "e.g. Berlin" },
    postcode: { label: "Postcode", required: true, before: true, pattern: /^\d{5}$/, example: "10115", message: "Enter a 5-digit postcode, like 10115" },
    street: "e.g. Hauptstraße 12",
    address2: "Floor, apartment or c/o",
  },
  France: {
    region: null,
    city: { label: "City", placeholder: "e.g. Paris" },
    postcode: { label: "Postcode", required: true, before: true, pattern: /^\d{5}$/, example: "75008", message: "Enter a 5-digit postcode, like 75008" },
    street: "e.g. 10 Rue de Rivoli",
    address2: "Building, floor or apartment",
  },
  Netherlands: {
    region: null,
    city: { label: "City", placeholder: "e.g. Amsterdam" },
    postcode: { label: "Postcode", required: true, before: true, upper: true, pattern: /^\d{4}\s?[A-Za-z]{2}$/, example: "1012 AB", message: "Enter a postcode like 1012 AB" },
    street: "e.g. Damrak 1",
    address2: "Floor or apartment",
  },
  India: {
    region: { label: "State", required: true, placeholder: "e.g. Maharashtra" },
    city: { label: "City", placeholder: "e.g. Mumbai" },
    postcode: { label: "PIN code", required: true, pattern: /^\d{6}$/, example: "400001", message: "Enter a 6-digit PIN code, like 400001" },
    street: "e.g. 12 MG Road",
    address2: "Flat, building or a landmark",
  },
};

const DEFAULT = {
  region: { label: "State, province or region", required: true, placeholder: "" },
  city: { label: "City or town", placeholder: "" },
  postcode: POSTCODE_ANY,
  street: "House number and street",
  address2: "Flat, building or a landmark",
};

// Every other country: state and postcode are required (TeeJay's rule), except where the country
// doesn't use them in addresses, so nobody gets stuck on a box they can't fill.
const NO_REGION = new Set(["Austria", "Bahrain", "Belgium", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia", "Finland", "Hong Kong", "Hungary", "Iceland", "Israel", "Kuwait", "Latvia", "Lebanon", "Lithuania", "Luxembourg", "Malta", "Mauritius", "Norway", "Poland", "Portugal", "Qatar", "Singapore", "Slovakia", "Slovenia", "Sweden", "Switzerland"]);
const NO_POSTCODE = new Set(["Angola", "Benin", "Botswana", "Burkina Faso", "Cameroon", "Côte d'Ivoire", "Gabon", "Gambia", "Hong Kong", "Jamaica", "Malawi", "Mali", "Namibia", "Niger", "Qatar", "Rwanda", "Sierra Leone", "Togo", "Uganda", "Zimbabwe"]);
const defaults = new Map();

export function addressFormat(country) {
  if (FORMATS[country]) return FORMATS[country];
  if (!defaults.has(country)) {
    defaults.set(country, { ...DEFAULT, region: NO_REGION.has(country) ? null : DEFAULT.region, postcode: NO_POSTCODE.has(country) ? null : DEFAULT.postcode });
  }
  return defaults.get(country);
}

// Tidies a postcode the way that country writes it ("m11ae" → "M1 1AE" stays as typed but upper-cased)
export function cleanPostcode(country, v) {
  const f = addressFormat(country).postcode;
  const t = String(v || "").trim().replace(/\s+/g, " ");
  return f?.upper ? t.toUpperCase() : t;
}

// Country-specific checks. Returns { field: message } for anything wrong.
export function addressErrors(a) {
  const out = {};
  if (!a?.country) return out;
  const f = addressFormat(a.country);
  const region = String(a.state || "").trim();
  if (f.region) {
    if (f.region.required && region.length < 2) out.state = `Choose the ${f.region.label.toLowerCase()}`;
    else if (f.region.options && region && !f.region.options.includes(region)) out.state = `Choose the ${f.region.label.toLowerCase()} from the list`;
  }
  const pc = String(a.postcode || "").trim();
  if (f.postcode) {
    if (f.postcode.required && !pc) out.postcode = `Enter the ${f.postcode.label}`;
    else if (pc && !f.postcode.pattern.test(pc)) out.postcode = f.postcode.message;
  }
  return out;
}

// Adds the country checks to a zod schema: schema.superRefine(addressRules)
export function addressRules(data, ctx) {
  for (const [path, message] of Object.entries(addressErrors(data))) ctx.addIssue({ code: "custom", path: [path], message });
}
