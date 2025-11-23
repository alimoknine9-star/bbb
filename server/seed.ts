import { db } from "./db";
import { tables, menuItems, users } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Create admin user
  await db.insert(users).values({
    username: "admin",
    password: "admin123",
    role: "admin",
    name: "Admin User",
  });

  console.log("✓ Created admin user");

  // Create tables
  const tablesToCreate = [
    { number: 1, capacity: 2, status: "free" as const, qrCode: "table-1-qr" },
    { number: 2, capacity: 4, status: "free" as const, qrCode: "table-2-qr" },
    { number: 3, capacity: 4, status: "free" as const, qrCode: "table-3-qr" },
    { number: 4, capacity: 6, status: "free" as const, qrCode: "table-4-qr" },
    { number: 5, capacity: 2, status: "free" as const, qrCode: "table-5-qr" },
    { number: 6, capacity: 4, status: "free" as const, qrCode: "table-6-qr" },
  ];

  await db.insert(tables).values(tablesToCreate);
  console.log("✓ Created tables");

  // Create menu items with generated images
  const menuItemsToCreate = [
    {
      name: "Crispy French Fries",
      category: "appetizers" as const,
      price: "6.99",
      description: "Golden crispy french fries seasoned to perfection, served with house sauce",
      imageUrl: "/attached_assets/generated_images/appetizer_french_fries.png",
      available: true,
    },
    {
      name: "Bruschetta",
      category: "appetizers" as const,
      price: "8.99",
      description: "Fresh tomatoes, basil, and mozzarella on toasted artisan bread",
      imageUrl: "/attached_assets/generated_images/appetizer_bruschetta.png",
      available: true,
    },
    {
      name: "Classic Burger",
      category: "mains" as const,
      price: "14.99",
      description: "Juicy beef patty with cheese, lettuce, tomato, and our special sauce on a sesame bun",
      imageUrl: "/attached_assets/generated_images/main_course_burger.png",
      available: true,
    },
    {
      name: "Pasta Carbonara",
      category: "mains" as const,
      price: "16.99",
      description: "Creamy carbonara with crispy bacon and fresh parmesan cheese",
      imageUrl: "/attached_assets/generated_images/main_course_pasta.png",
      available: true,
    },
    {
      name: "Grilled Salmon",
      category: "mains" as const,
      price: "22.99",
      description: "Fresh Atlantic salmon grilled to perfection, served with asparagus and lemon",
      imageUrl: "/attached_assets/generated_images/main_course_salmon.png",
      available: true,
    },
    {
      name: "Margherita Pizza",
      category: "mains" as const,
      price: "13.99",
      description: "Wood-fired pizza with fresh mozzarella, basil, and tomato sauce",
      imageUrl: "/attached_assets/generated_images/main_course_pizza.png",
      available: true,
    },
    {
      name: "Fresh Lemonade",
      category: "drinks" as const,
      price: "4.99",
      description: "Freshly squeezed lemonade with mint and ice",
      imageUrl: "/attached_assets/generated_images/beverage_lemonade.png",
      available: true,
    },
    {
      name: "Espresso",
      category: "drinks" as const,
      price: "3.99",
      description: "Rich Italian espresso made from premium beans",
      imageUrl: "/attached_assets/generated_images/beverage_coffee.png",
      available: true,
    },
    {
      name: "Chocolate Cake",
      category: "desserts" as const,
      price: "7.99",
      description: "Decadent chocolate cake with layers of chocolate ganache",
      imageUrl: "/attached_assets/generated_images/dessert_chocolate_cake.png",
      available: true,
    },
    {
      name: "Tiramisu",
      category: "desserts" as const,
      price: "8.99",
      description: "Classic Italian tiramisu with coffee-soaked ladyfingers and mascarpone",
      imageUrl: "/attached_assets/generated_images/dessert_tiramisu.png",
      available: true,
    },
  ];

  await db.insert(menuItems).values(menuItemsToCreate);
  console.log("✓ Created menu items");

  console.log("Database seeded successfully!");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .then(() => {
    process.exit(0);
  });
