export type Product = {
  name: string
  category: string
  price: number
  maxLaptopSizeInches: number | null
  material: string
  capacityLiters: number
}

export const products: Product[] = [
  {
    name: 'Mochila Urbana Atlas',
    category: 'Mochilas',
    price: 289.9,
    maxLaptopSizeInches: 15.6,
    material: 'Poliéster reciclado',
    capacityLiters: 22,
  },
  {
    name: 'Mochila Executiva Nexo',
    category: 'Mochilas',
    price: 349.9,
    maxLaptopSizeInches: null,
    material: 'Nylon resistente à água',
    capacityLiters: 26,
  },
  {
    name: 'Bolsa Tiracolo Brisa',
    category: 'Bolsas',
    price: 179.9,
    maxLaptopSizeInches: 13,
    material: 'Lona de algodão',
    capacityLiters: 8,
  },
]
