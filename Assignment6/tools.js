import { tool } from "langchain";
import { z } from "zod";

import {
    searchProduct,
    filterProducts,
    checkStock,
    calculateBundle
} from "./calculations.js";


// TOOL 1: Product lookup

export const searchProductTool = tool(
    async ({ productName }) => {

        console.log("Tool executed: search_product", {
            productName
        });

        return JSON.stringify(
            searchProduct(productName)
        );
    },
    {
        name: "search_product",

        description: `
        Retrieves a specific product from the internal
        store catalogue, including its price, RAM and stock.
        Use the full product name.
        `,

        schema: z.object({
            productName: z.string().trim().min(1).describe(
                "Full product name, such as ASUS Vivobook"
            )
        })
    }
);


// TOOL 2: Filter products

export const filterProductsTool = tool(
    async ({ category, maxPrice, minRamGB }) => {

        console.log("Tool executed: filter_products", {
            category,
            maxPrice,
            minRamGB
        });

        return JSON.stringify(
            filterProducts(category, maxPrice, minRamGB)
        );
    },
    {
        name: "filter_products",

        description: `
        Filters products from the internal store catalogue
        by category, maximum price and minimum RAM.

        Available categories are laptop and accessories.
        Maximum price is inclusive.
        Results include out-of-stock products with
        their availability information.
        `,

        schema: z.object({

            category: z.string().trim().min(1).describe(
                "Product category: laptop or accessories"
            ),

            maxPrice: z.number()
                .finite()
                .nonnegative()
                .optional()
                .describe("Maximum price in INR"),

            minRamGB: z.number()
                .finite()
                .positive()
                .optional()
                .describe("Minimum RAM capacity in GB")
        })
    }
);


// TOOL 3: Stock checking

export const checkStockTool = tool(
    async ({ productName }) => {

        console.log("Tool executed: check_stock", {
            productName
        });

        return JSON.stringify(
            checkStock(productName)
        );
    },
    {
        name: "check_stock",

        description: `
        Checks the current availability and stock quantity
        of a product in the internal store catalogue.
        `,

        schema: z.object({
            productName: z.string().trim().min(1).describe(
                "Full product name"
            )
        })
    }
);


// TOOL 4: Bundle calculation (Bonus)

export const calculateBundleTool = tool(
    async ({ items, maxBudget }) => {

        console.log("Tool executed: calculate_bundle", {
            items,
            maxBudget
        });

        return JSON.stringify(
            calculateBundle(items, maxBudget)
        );
    },
    {
        name: "calculate_bundle",

        description: `
        Calculates the combined price of selected store
        products and quantities.

        Checks whether the total fits within the budget
        and whether sufficient stock is available.

        Use this tool for laptop and accessory bundles.
        This tool does not purchase or reserve products.
        `,

        schema: z.object({

            items: z.array(
                z.object({

                    productName: z.string()
                        .trim()
                        .min(1),

                    quantity: z.number()
                        .int()
                        .positive()
                        .max(1000)
                })
            ).min(1).max(100),

            maxBudget: z.number()
                .finite()
                .nonnegative()
                .max(Number.MAX_SAFE_INTEGER)
                .describe("Total available budget in INR")
        })
    }
);