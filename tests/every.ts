import { SERVICE_ORDER, type ServiceId } from "@/lib/services";

/** All sixteen ways to choose from four, nothing and everything included. */
export const EVERY: ServiceId[][] = Array.from({ length: 16 }, (_, n) => SERVICE_ORDER.filter((_, i) => n & (1 << i)));
