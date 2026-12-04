/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user: {
      id: number;
      email: string;
      name: string;
      role: 'admin' | 'agency';
      agencyId: number | null;
    } | null;
  }
}
