/* Gallery photos (Unsplash). */

export const galleryCategories = [
  { id: "all", name: "All" },
  { id: "interior", name: "Interior" },
  { id: "coffee", name: "Coffee" },
  { id: "food", name: "Food" },
  { id: "community", name: "Community" },
];

export interface Photo {
  src: string;
  category: string;
  alt: string;
}

export const photos: Photo[] = [
  { src: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1200&q=80", category: "interior", alt: "Cafe interior with warm lighting" },
  { src: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&q=80", category: "coffee", alt: "Latte art heart" },
  { src: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1200&q=80", category: "coffee", alt: "Coffee cup on table" },
  { src: "https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?w=1200&q=80", category: "interior", alt: "Cozy seating area" },
  { src: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=1200&q=80", category: "food", alt: "Fresh croissants" },
  { src: "https://images.unsplash.com/photo-1525193612562-0ec53b0e5d7c?w=1200&q=80", category: "community", alt: "Friends enjoying coffee" },
  { src: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=1200&q=80", category: "coffee", alt: "Coffee beans close-up" },
  { src: "https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=1200&q=80", category: "food", alt: "Avocado toast" },
  { src: "https://images.unsplash.com/photo-1504630083234-14187a9df0f5?w=1200&q=80", category: "interior", alt: "Coffee bar detail" },
  { src: "https://images.unsplash.com/photo-1517705008128-361805f42e86?w=1200&q=80", category: "community", alt: "Barista serving customer" },
  { src: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&q=80", category: "coffee", alt: "Pour over coffee" },
  { src: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=1200&q=80", category: "food", alt: "Açaí bowl" },
  { src: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=1200&q=80", category: "interior", alt: "Menu board" },
  { src: "https://images.unsplash.com/photo-1529892485617-25f63cd7b1e9?w=1200&q=80", category: "community", alt: "Community event" },
  { src: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1200&q=80", category: "coffee", alt: "Espresso shot" },
];
