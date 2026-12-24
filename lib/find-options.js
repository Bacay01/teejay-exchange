// Choices for the "Find me a gift" form. The server checks every answer against these same lists.
import { OCCASIONS } from "./site";

export const RELATIONS = [
  "Mum", "Dad", "Sister", "Brother", "Partner", "Wife", "Husband",
  "Friend", "Child", "Grandparent", "Colleague", "Someone else",
];

export const AGES = ["Baby (0–2)", "Child (3–12)", "Teen (13–19)", "Adult (20–59)", "60 and over"];

export const OCCASION_LABELS = [...OCCASIONS.map((o) => o.label), "Other"];

export const BUDGETS = [
  "Under ₦30,000",
  "₦30,000 – ₦80,000",
  "₦80,000 – ₦150,000",
  "₦150,000 – ₦300,000",
  "Above ₦300,000",
  "Not sure yet",
];

export const POPULAR_COUNTRIES = [
  "United Kingdom", "United States", "Canada", "Nigeria", "Ghana", "Ireland",
  "Germany", "United Arab Emirates", "South Africa", "Australia",
];

export const COUNTRIES = [
  "Algeria", "Angola", "Argentina", "Australia", "Austria", "Bahrain", "Belgium", "Benin", "Botswana", "Brazil",
  "Bulgaria", "Burkina Faso", "Cameroon", "Canada", "Chile", "China", "Colombia", "Côte d'Ivoire", "Croatia",
  "Cyprus", "Czech Republic", "Denmark", "Egypt", "Estonia", "Ethiopia", "Finland", "France", "Gabon", "Gambia",
  "Germany", "Ghana", "Greece", "Hong Kong", "Hungary", "Iceland", "India", "Indonesia", "Ireland", "Israel",
  "Italy", "Jamaica", "Japan", "Jordan", "Kenya", "Kuwait", "Latvia", "Lebanon", "Liberia", "Lithuania",
  "Luxembourg", "Malawi", "Malaysia", "Mali", "Malta", "Mauritius", "Mexico", "Morocco", "Mozambique", "Namibia",
  "Netherlands", "New Zealand", "Niger", "Nigeria", "Norway", "Oman", "Pakistan", "Philippines", "Poland",
  "Portugal", "Qatar", "Romania", "Rwanda", "Saudi Arabia", "Senegal", "Sierra Leone", "Singapore", "Slovakia",
  "Slovenia", "South Africa", "South Korea", "Spain", "Sweden", "Switzerland", "Tanzania", "Thailand", "Togo",
  "Trinidad and Tobago", "Tunisia", "Turkey", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom",
  "United States", "Vietnam", "Zambia", "Zimbabwe",
];

export const MAX_PHOTOS = 3;
export const MAX_PHOTO_MB = 5;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
