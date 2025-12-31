export type Product = {
  id: string
  seller_id: string
  title: string
  price: number
  description: string | null
  created_at: string
}

export type Reel = {
  id: string
  product_id: string
  video_path: string
  caption: string | null
  created_at: string
  product: Product
}

export type Comment = {
  id: string
  reel_id: string
  user_id: string
  text: string
  parent_comment_id: string | null
  created_at: string
}
