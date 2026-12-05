import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { DigitalMenuClient } from "./DigitalMenuClient";
import { query } from "@/lib/db";
import type { MenuCategory as DBMenuCategory, MenuItem as DBMenuItem } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Notre Carte | Epictete Restaurant",
  description: "Découvrez notre carte de cuisine italienne authentique. Antipasti, pâtes fraîches, pizzas napolitaines, viandes et poissons préparés avec des ingrédients frais de notre ferme biologique.",
  keywords: ["menu", "carte", "restaurant italien", "pizza", "pâtes", "Casablanca", "Bouskoura"],
};

// ISR: the menu is rendered on the server so the dishes and their image URLs are
// in the initial HTML (images start loading at once, no client-fetch gate after
// hydration). Revalidated every 5 min. Mirrors exactly what the client used to
// fetch from Supabase (same filter/order), so DigitalMenuClient can skip its own
// fetch when seeded — and falls back to fetching if this query fails.
export const revalidate = 300;

async function getInitialMenu(): Promise<{
  categories: DBMenuCategory[];
  items: DBMenuItem[];
}> {
  try {
    const [cats, items] = await Promise.all([
      query<DBMenuCategory>(`SELECT * FROM menu_categories ORDER BY sort_order`),
      query<DBMenuItem>(
        `SELECT * FROM menu_items WHERE is_available = true ORDER BY sort_order`,
      ),
    ]);
    return { categories: cats.rows, items: items.rows };
  } catch {
    // DB unreachable (e.g. at build time) — render without seed data; the
    // client will fetch on mount, exactly as before this change.
    return { categories: [], items: [] };
  }
}

export default async function MenuPage() {
  const { categories, items } = await getInitialMenu();

  return (
    <>
      <Header hideThemeToggle />
      <DigitalMenuClient initialCategories={categories} initialItems={items} />
      <Footer />
    </>
  );
}
