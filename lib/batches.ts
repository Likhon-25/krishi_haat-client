export const CROP_CATEGORIES = [
  "Vegetables",
  "Fruits",
  "Rice & Paddy",
  "Pulses",
  "Spices",
  "Oilseeds",
  "Cereals & Grains",
  "Flowers",
  "Herbs",
  "Nuts",
  "Sugar Crops",
  "Other Crops",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export const BANGLADESH_DISTRICTS = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokathi",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
] as const;

export const BATCH_SORT_OPTIONS = [
  { value: "harvest_asc", label: "Harvest Date: Soonest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
] as const;

export type BatchSortValue = (typeof BATCH_SORT_OPTIONS)[number]["value"];

export const DEFAULT_BATCH_SORT: BatchSortValue = "harvest_asc";
export const BATCHES_PER_PAGE = 9;

export type BatchListItem = {
  _id: string;
  cropId?: string;
  cropName: string;
  category: string;
  title: string;
  description?: string;
  image?: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge?: number;
  status: string;
  operatorName: string;
  farmName: string;
};

export type BatchListResponse = {
  batches: BatchListItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatPricePerKg(price: number): string {
  return `BDT ${price.toLocaleString("en-US")}/kg`;
}
