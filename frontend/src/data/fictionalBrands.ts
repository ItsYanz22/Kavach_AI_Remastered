/**
 * Kavach AI Remastered - Verified Fictional Brands Registry
 * Compliance with Hackathon Requirement R9 (No trademark infringement or brand spoofing).
 * Verified against live search results in Phase 0.5 Errata E2.
 */

export interface FictionalBrand {
  id: string;
  name: string;
  category: "bank" | "upi" | "logistics" | "ecommerce" | "telecom" | "utility";
  exampleService: string;
  safeDomains: string[];
}

export const FICTIONAL_BRANDS: Record<string, FictionalBrand> = {
  valtoria_bank: {
    id: "valtoria_bank",
    name: "Valtoria Union Bank",
    category: "bank",
    exampleService: "NetBanking & Savings",
    safeDomains: ["valtoria-union.fictional", "netbanking.valtoriabank.internal"],
  },
  solvendra_bank: {
    id: "solvendra_bank",
    name: "Solvendra Reserve Bank",
    category: "bank",
    exampleService: "Credit Cards & Debit Security",
    safeDomains: ["solvendra-reserve.fictional"],
  },
  apex_national: {
    id: "apex_national",
    name: "ApexNational Bancorp",
    category: "bank",
    exampleService: "Loan & Vault Services",
    safeDomains: ["apexnational.fictional"],
  },
  zentra_rupee: {
    id: "zentra_rupee",
    name: "ZentraRupee",
    category: "upi",
    exampleService: "UPI & Instant Wallet",
    safeDomains: ["zentrarupee.fictional"],
  },
  vyom_cash: {
    id: "vyom_cash",
    name: "VyomCash",
    category: "upi",
    exampleService: "Peer-to-Peer Payments & QR Scan",
    safeDomains: ["vyomcash.fictional"],
  },
  kavach_upi: {
    id: "kavach_upi",
    name: "KavachUPI",
    category: "upi",
    exampleService: "Secure Settlement Gateway",
    safeDomains: ["kavachupi.fictional"],
  },
  aeronox: {
    id: "aeronox",
    name: "AeroNox Express",
    category: "logistics",
    exampleService: "Priority Parcel Dispatch",
    safeDomains: ["aeronox-express.fictional"],
  },
  chrononox: {
    id: "chrononox",
    name: "ChronoNox Logistics",
    category: "logistics",
    exampleService: "Freight & Delivery Tracking",
    safeDomains: ["chrononox.fictional"],
  },
  aethelmart: {
    id: "aethelmart",
    name: "AethelMart",
    category: "ecommerce",
    exampleService: "Online Retail & Deals",
    safeDomains: ["aethelmart.fictional"],
  },
  kavach_cart: {
    id: "kavach_cart",
    name: "KavachCart",
    category: "ecommerce",
    exampleService: "E-Commerce Marketplace",
    safeDomains: ["kavachcart.fictional"],
  },
  echogrid: {
    id: "echogrid",
    name: "EchoGrid Telecom",
    category: "telecom",
    exampleService: "5G Cellular & eSIM Service",
    safeDomains: ["echogrid.fictional"],
  },
  zulontalk: {
    id: "zulontalk",
    name: "ZulonTalk Messenger",
    category: "telecom",
    exampleService: "Encrypted Messaging",
    safeDomains: ["zulontalk.fictional"],
  },
  electrovardhan: {
    id: "electrovardhan",
    name: "ElectroVardhan Power Board",
    category: "utility",
    exampleService: "State Electricity Transmission",
    safeDomains: ["electrovardhan.fictional"],
  },
};

export const FICTIONAL_BRAND_NAMES = Object.values(FICTIONAL_BRANDS).map(
  (b) => b.name
);
