export const CATEGORY_IMAGE_URLS: Record<string, string> = {
  screens:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c9/Disassembled_LCD_screen_assembly_of_a_Lenovo_ThinkPad_X220.jpg/960px-Disassembled_LCD_screen_assembly_of_a_Lenovo_ThinkPad_X220.jpg",
  batteries:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Acer_AC10D31_Li-ion_battery_pack-3588.jpg/960px-Acer_AC10D31_Li-ion_battery_pack-3588.jpg",
  keyboards:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d6/HP_Pavilion_Computer_laptop_keyboard_closeup.jpg/960px-HP_Pavilion_Computer_laptop_keyboard_closeup.jpg",
  ram: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg/960px-Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg",
  boards:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Lenovo_ThinkPad_X220_motherboard_%28FRU_04W3290%29_with_CPU_heatsink_backplate_installed_and_removed.jpg/960px-Lenovo_ThinkPad_X220_motherboard_%28FRU_04W3290%29_with_CPU_heatsink_backplate_installed_and_removed.jpg",
  chargers:
    "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Lenovo_65W_20V_AC_adapter_%28FRU_42T5283%29_for_ThinkPad_laptops.jpg/960px-Lenovo_65W_20V_AC_adapter_%28FRU_42T5283%29_for_ThinkPad_laptops.jpg",
};

export const CATEGORIES = [
  { slug: "screens", name: "Screens", imageLabel: "screen", imageUrl: CATEGORY_IMAGE_URLS.screens },
  { slug: "batteries", name: "Batteries", imageLabel: "battery", imageUrl: CATEGORY_IMAGE_URLS.batteries },
  { slug: "keyboards", name: "Keyboards", imageLabel: "keyboard", imageUrl: CATEGORY_IMAGE_URLS.keyboards },
  { slug: "ram", name: "RAM & Storage", imageLabel: "RAM / SSD", imageUrl: CATEGORY_IMAGE_URLS.ram },
  { slug: "boards", name: "Motherboards", imageLabel: "board", imageUrl: CATEGORY_IMAGE_URLS.boards },
  { slug: "chargers", name: "Chargers", imageLabel: "charger", imageUrl: CATEGORY_IMAGE_URLS.chargers },
] as const;

export const CATEGORY_TITLES: Record<string, string> = {
  all: "All parts",
  screens: "Screens & display parts",
  batteries: "Batteries",
  keyboards: "Keyboards & input",
  ram: "RAM & storage",
  boards: "Motherboards & cooling",
  chargers: "Chargers & power",
};

export const CONDITIONS = ["New", "Refurbished", "Used"] as const;
export type Condition = (typeof CONDITIONS)[number];

export const CONDITION_META: Record<Condition, { bg: string; fg: string }> = {
  New: { bg: "var(--pc-success-bg)", fg: "var(--pc-success)" },
  Refurbished: { bg: "var(--pc-accent-bg)", fg: "var(--pc-accent)" },
  Used: { bg: "var(--pc-warning-bg)", fg: "var(--pc-warning)" },
};

export const CONDITION_WARRANTY: Record<Condition, string> = {
  New: "Sealed, 1-yr warranty",
  Refurbished: "≥ 90% health, 6-mo warranty",
  Used: "≥ 80% health, 90-day",
};
