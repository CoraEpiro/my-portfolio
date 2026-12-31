import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sumformer vs Transformer",
  description: "Interactive research explorer comparing permutation-equivariant neural networks using publicly available experimental measurements.",
  alternates: { canonical: "/labs/sumformer" },
};

export default function SumformerLayout({ children }: { children: ReactNode }) {
  return children;
}
