import { NextResponse } from "next/server";
import { seedProductsToFirestore } from "@/services/products/seedProducts";

export async function POST() {
  try {
    const seededIds = await seedProductsToFirestore();
    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${seededIds.length} products to Firestore.`,
      seededIds,
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Failed to seed products to Firestore";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
