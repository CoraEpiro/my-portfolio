import type { Metadata } from "next";
import RetailLab from "./RetailLab";

export const metadata: Metadata = {
  title: "Retail Analytics Lab",
  description: "An interactive, independent simulation of retail journeys, conversion, sales and customer segments using generated fictional events.",
  alternates: { canonical: "/labs/retail" },
};

export default function Page() {
  return <RetailLab />;
}
