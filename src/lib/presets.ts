// Built-in demo API URLs for the preset chips.

export type Preset = {
  label: string;
  url: string;
  description: string;
};

export const presets: Preset[] = [
  {
    label: "Users",
    url: "https://jsonplaceholder.typicode.com/users",
    description: "10 users with name, email, address, company",
  },
  {
    label: "Posts",
    url: "https://jsonplaceholder.typicode.com/posts",
    description: "100 blog posts with title and body",
  },
  {
    label: "Pokémon",
    url: "https://pokeapi.co/api/v2/pokemon?limit=50",
    description: "50 Pokémon names from PokéAPI",
  },
  {
    label: "Countries",
    url: "https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags",
    description: "All countries with capital, region, population",
  },
  {
    label: "Products",
    url: "https://dummyjson.com/products?limit=30",
    description: "30 products with price, rating, category",
  },
  {
    label: "Repos",
    url: "https://api.github.com/repositories?per_page=30",
    description: "30 public GitHub repositories",
  },
];
