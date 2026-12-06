import { products } from "./data.js";

function normalize(value) {
    return value.trim().toLowerCase().replace(/\s+/g, " ");
}

// 1. Search for a product by name
export function searchProduct(productName) {

    const normalizedName = normalize(productName);

    const product = products.find(
        item => normalize(item.name) === normalizedName
    );

    if (!product) {
        return {
            found: false,
            message: "Product not found in the store catalogue."
        };
    }

    return {
        found: true,
        ...product,
        available: product.stock > 0,
        currency: "INR"
    };
}

// Convert RAM strings such as "16GB" into numbers
function parseRamGB(ram) {

    if (typeof ram !== "string") {
        return null;
    }

    const match = ram.trim().match(/^(\d+)\s*GB$/i);

    return match ? Number(match[1]) : null;
}

// 2. Filter products
export function filterProducts(
    category,
    maxPrice,
    minRamGB
) {
    let normalizedCategory = normalize(category);

    if (normalizedCategory === "laptops") {
        normalizedCategory = "laptop";
    }

    if (normalizedCategory === "accessory") {
        normalizedCategory = "accessories";
    }

    const matchingProducts = products.filter(product => {

        if (product.category !== normalizedCategory) {
            return false;
        }

        if (
            maxPrice !== undefined &&
            product.price > maxPrice
        ) {
            return false;
        }

        if (minRamGB !== undefined) {

            const ramGB = parseRamGB(product.ram);

            if (ramGB === null || ramGB < minRamGB) {
                return false;
            }
        }

        return true;
    });

    return {
        count: matchingProducts.length,
        currency: "INR",

        products: matchingProducts.map(product => ({
            ...product,
            available: product.stock > 0
        }))
    };
}

// 3. Check stock availability
export function checkStock(productName) {

    const product = searchProduct(productName);

    if (!product.found) {
        return product;
    }

    return {
        found: true,
        name: product.name,
        stock: product.stock,
        available: product.stock > 0
    };
}

export function calculateBundle(items, maxBudget) {

    const quantities = new Map();

    // Combine duplicate products
    for (const item of items) {

        const product = searchProduct(item.productName);

        if (!product.found) {
            return {
                success: false,
                message: `Product not found: ${item.productName}`
            };
        }

        if (
            !Number.isSafeInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return {
                success: false,
                message: "Quantity must be a positive integer."
            };
        }

        const previous = quantities.get(product.id) ?? 0;

        quantities.set(
            product.id,
            previous + item.quantity
        );
    }

    const bundle = [];

    let total = 0;
    let allAvailable = true;

    for (const [productId, quantity] of quantities) {

        const product = products.find(
            item => item.id === productId
        );

        const subtotal = product.price * quantity;

        const available = product.stock >= quantity;

        if (!available) {
            allAvailable = false;
        }

        total += subtotal;

        bundle.push({
            productName: product.name,
            unitPrice: product.price,
            quantity,
            subtotal,
            availableStock: product.stock,
            available
        });
    }

    return {
        success: true,
        currency: "INR",
        items: bundle,
        total,
        maxBudget,
        remainingBudget: maxBudget - total,
        withinBudget: total <= maxBudget,
        allAvailable,

        canPurchase:
            allAvailable && total <= maxBudget
    };
}