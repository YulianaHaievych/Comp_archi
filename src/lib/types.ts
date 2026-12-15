export interface Product {
  id: string;
  title: string;
  price: number;
  category: string;
  description: string;
  emoji: string;
  stock: number;
  specs: Record<string, string>;
}

export interface CartItem {
  product: Pick<Product, 'id' | 'title' | 'price' | 'emoji'>;
  quantity: number;
}
