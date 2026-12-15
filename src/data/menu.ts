/* Menu content shared by the Menu page and the home page. */

export const categories = [
  { id: "all", name: "All" },
  { id: "coffee", name: "Coffee" },
  { id: "tea", name: "Tea" },
  { id: "breakfast", name: "Breakfast" },
  { id: "lunch", name: "Lunch" },
  { id: "pastries", name: "Pastries" },
];

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  image: string;
  featured?: boolean;
  dietary?: string[];
  allergens?: string[];
  fullDescription?: string;
  /** 3D vessel shown in the detail view for drinks */
  vessel?: "espresso" | "latte" | "coldbrew" | "matcha";
}

export const menuItems: MenuItem[] = [
  {
    id: 1,
    name: "Signature Espresso",
    vessel: "espresso",
    description: "Our house blend with notes of dark chocolate and caramel",
    fullDescription: "Our signature blend, sourced from small-batch roasters in Colombia and Ethiopia. This double-shot espresso features rich notes of dark chocolate, caramel, and a hint of citrus. Perfectly balanced with a velvety crema.",
    price: "₹375",
    category: "coffee",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&q=80",
    featured: true,
    dietary: ["vegan"],
  },
  {
    id: 2,
    name: "Vanilla Oat Latte",
    vessel: "latte",
    description: "Creamy oat milk latte with house-made vanilla syrup",
    fullDescription: "A silky-smooth latte crafted with our house espresso and creamy oat milk. We add just a touch of our house-made vanilla bean syrup for subtle sweetness. Finished with beautiful latte art.",
    price: "₹500",
    category: "coffee",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=600&q=80",
    dietary: ["vegan", "dairy-free"],
  },
  {
    id: 3,
    name: "Cold Brew",
    vessel: "coldbrew",
    description: "18-hour steeped cold brew, smooth and refreshing",
    fullDescription: "Our cold brew is steeped for 18 hours over single-origin Ethiopian beans. The result is an impossibly smooth, naturally sweet coffee with low acidity. Served over ice.",
    price: "₹450",
    category: "coffee",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80",
    dietary: ["vegan"],
  },
  {
    id: 4,
    name: "Ceremonial Matcha Latte",
    vessel: "matcha",
    description: "Premium grade matcha with oat milk foam",
    fullDescription: "We use only ceremonial-grade matcha from Uji, Japan. Whisked to perfection and combined with silky oat milk for a creamy, earthy, and slightly sweet experience. Available hot or iced.",
    price: "₹550",
    category: "tea",
    image: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&q=80",
    featured: true,
    dietary: ["vegan", "dairy-free"],
  },
  {
    id: 5,
    name: "London Fog",
    vessel: "latte",
    description: "Earl Grey tea, vanilla, and steamed milk",
    fullDescription: "A comforting classic made with organic Earl Grey tea, house-made vanilla syrup, and your choice of steamed milk. The bergamot notes pair beautifully with the sweet vanilla.",
    price: "₹450",
    category: "tea",
    image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=600&q=80",
  },
  {
    id: 6,
    name: "Avocado Toast",
    description: "Sourdough, smashed avocado, poached eggs, microgreens",
    fullDescription: "Our bestseller. Thick-cut sourdough from a local bakery, topped with perfectly ripe avocado, two poached eggs, pickled red onion, microgreens, and a drizzle of extra virgin olive oil. Finished with sea salt and cracked pepper.",
    price: "₹1,150",
    category: "breakfast",
    image: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=600&q=80",
    featured: true,
    dietary: ["vegetarian"],
    allergens: ["gluten", "eggs"],
  },
  {
    id: 7,
    name: "Açaí Bowl",
    description: "Organic açaí blend with fresh fruits and granola",
    fullDescription: "A thick, smoothie-like bowl made with organic açaí, banana, and mixed berries. Topped with house-made granola, fresh strawberries, blueberries, sliced banana, coconut flakes, and a drizzle of local honey.",
    price: "₹1,100",
    category: "breakfast",
    image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80",
    dietary: ["vegan", "gluten-free"],
  },
  {
    id: 8,
    name: "Classic Eggs Benedict",
    description: "Poached eggs, Canadian bacon, hollandaise",
    fullDescription: "Two perfectly poached eggs nestled on toasted English muffins with premium Canadian bacon, smothered in our silky house-made hollandaise sauce. Served with crispy breakfast potatoes.",
    price: "₹1,350",
    category: "breakfast",
    image: "https://images.unsplash.com/photo-1608039829572-8b6f4b3f0f1a?w=600&q=80",
    allergens: ["gluten", "eggs", "dairy"],
  },
  {
    id: 9,
    name: "Mediterranean Grain Bowl",
    description: "Quinoa, falafel, hummus, roasted vegetables",
    fullDescription: "A nourishing bowl of fluffy quinoa topped with house-made falafel, creamy hummus, roasted red peppers, cucumber, cherry tomatoes, kalamata olives, and a lemon-tahini dressing.",
    price: "₹1,250",
    category: "lunch",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
    featured: true,
    dietary: ["vegan", "gluten-free"],
  },
  {
    id: 10,
    name: "Grilled Chicken Sandwich",
    description: "Herb-marinated chicken, pesto aioli, ciabatta",
    fullDescription: "Juicy herb-marinated chicken breast grilled to perfection, topped with basil pesto aioli, fresh mozzarella, sun-dried tomatoes, and arugula. Served on toasted ciabatta with a side of mixed greens.",
    price: "₹1,150",
    category: "lunch",
    image: "https://images.unsplash.com/photo-1553909489-cd47e0907980?w=600&q=80",
    allergens: ["gluten", "dairy"],
  },
  {
    id: 11,
    name: "Butter Croissant",
    description: "Flaky, golden, baked fresh daily",
    fullDescription: "Our croissants are made using a traditional French technique with high-quality European butter. Laminated over three days for maximum flakiness. Baked fresh every morning.",
    price: "₹375",
    category: "pastries",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&q=80",
    allergens: ["gluten", "dairy"],
  },
  {
    id: 12,
    name: "Almond Croissant",
    description: "Filled with almond cream, topped with sliced almonds",
    fullDescription: "A twice-baked croissant filled with house-made almond frangipane cream, soaked in simple syrup, and topped with toasted sliced almonds and a dusting of powdered sugar. Decadent and nutty.",
    price: "₹450",
    category: "pastries",
    image: "https://images.unsplash.com/photo-1623334044303-241021148842?w=600&q=80",
    featured: true,
    allergens: ["gluten", "dairy", "nuts"],
  },
];
