export interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
    isFeatured: boolean;
    isBestSeller: boolean;
    isNew: boolean;
    ratingAverage?: number;
    reviewCount?: number;
    gender?: string;
    shape?: string;
    frameType?: string;
    brand?: string;
}
export type ProductResponse = Product[] | { products: Product[] };

export interface ProductDetailData extends Product {
    colors: {
        id: string;
        name: string;
        hex: string;
        images: string[];
    }[];
    sizes: string[];
    variants: {
        colorId: string;
        size: string;
        stock: number;
    }[];
    descriptionSections?: {
        title: string;
        paragraphs: string[];
        image: string;
        imageAlt: string;
    }[];
    reviewPreviews?: ReviewPreview[];
}
export interface ReviewPreview {
    id: number;
    rating: number;
    comment: string;
    userName: string;
    createdAt: string;
}

export interface Review extends ReviewPreview {
    productId: number;
    size: string;
    color: string;
    title: string;
    images: string[];
}
