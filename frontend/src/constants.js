const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const API_URL = BASE + "/api";

export const CATEGORIES = [
  "Electronics",
  "Books",
  "Clothing",
  "ID / Cards",
  "Keys",
  "Bags",
  "Other",
];
export const LOCATIONS = [
    "Main Library",
    "Cafeteria",
    "Lecture Hall",
    "Computer Lab",
    "Admin Block",
    "Sports Ground",
    "Hostel",
    "Chapel",
    "Other",
  ];