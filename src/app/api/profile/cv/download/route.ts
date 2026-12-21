import { deliverProfileCv } from "@/lib/cv-delivery";

export async function GET() { return deliverProfileCv("attachment"); }
