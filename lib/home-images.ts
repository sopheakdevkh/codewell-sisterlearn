export const HERO_SLIDES = [
  {
    src: "https://www.pse.ngo/sites/default/files/2024-09/132.jpeg",
    alt: "Children smiling together",
  },
  {
    src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoukvschXLKZYba2JHSiWRteg3-88SAaBhYpF42-aJKg&s=10",
    alt: "Children learning in a classroom",
  },
  {
    src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-Qbwy_wDhR6YA0wH7J8lpCOtKkiRGhbc5QXtQwXWn0J-ObbIYjkzwssM&s=10",
    alt: "Volunteers supporting a community",
  },
  {
    src: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDKTWblnDY7Y22UwAoAYR45TOC7lCaVqQmOpfX4VOCBNzAUOeTPDeXhosZ&s=10",
    alt: "Hands reaching out to help",
  },
] as const;

export const ACTIVITY_IMAGES = [
  "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80",
] as const;

export const ABOUT_US_IMAGE = HERO_SLIDES[0];

export const HOPE_BANNER_IMAGE = HERO_SLIDES[0];

export const AUTH_PAGE_BACKGROUND = {
  src: ACTIVITY_IMAGES[1],
  alt: "Students learning together in a classroom",
} as const;
