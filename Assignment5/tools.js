// the reason of making tool.js is to separate the tool logic from the
// main agent logic, making it easier to manage and maintain. 
// It allows for better organization of code, especially when there are
// multiple tools with different functionalities. This separation also promotes 
// reusability and makes it easier to test individual tools without affecting the main agent logic.

import { tool } from "langchain";
import { z } from "zod";

import {
    getTotalExpenses,
    getCategoryExpenses,
    getExpenseBreakdown,
    getBudgetStatus
} from "./calculations.js";


// TOOL 1: Total expenditure

export const totalExpensesTool = tool(
    async () => {

        console.log("Tool executed: get_total_expenses", {});

        return JSON.stringify({
            total: getTotalExpenses(),
            currency: "INR"
        });
    },
    {
        name: "get_total_expenses",

        description: `
        Calculates the total amount spent during
        the current simulated month.
        `,

        schema: z.object({})
    }
);


// TOOL 2: Category expenditure

export const categoryExpensesTool = tool(
    async ({ category }) => {

        console.log(
            "Tool executed: get_category_expenses",
            { category }
        );

        return JSON.stringify(
            getCategoryExpenses(category)
        );
    },
    {
        name: "get_category_expenses",

        description: `
        Retrieves total expenditure for a specific
        spending category.

        Returns found: false if the category
        does not exist.
        `,

        schema: z.object({
            category: z.string().trim().min(1).describe(
                "Expense category, such as food, travel or shopping"
            )
        })
    }
);


// TOOL 3: Expense breakdown

export const expenseBreakdownTool = tool(
    async () => {

        console.log("Tool executed: get_expense_breakdown", {});

        return JSON.stringify(
            getExpenseBreakdown()
        );
    },
    {
        name: "get_expense_breakdown",

        description: `
        Retrieves spending grouped by category,
        including the highest spending category.

        Useful for spending comparisons, identifying
        spending patterns and budgeting suggestions.
        `,

        schema: z.object({})
    }
);


// TOOL 4: Budget status

export const budgetStatusTool = tool(
    async ({ proposedAmount }) => {

        console.log(
            "Tool executed: get_budget_status",
            { proposedAmount }
        );

        return JSON.stringify(
            getBudgetStatus(proposedAmount)
        );
    },
    {
        name: "get_budget_status",

        description: `
        Retrieves the monthly budget, total expenditure
        and remaining budget.

        If a proposed purchase amount is supplied,
        calculates whether it fits within the budget,
        the remaining balance after the purchase,
        and how much the budget would be exceeded.
        `,

        schema: z.object({
            proposedAmount: z.number()
                .finite()
                .nonnegative()
                .optional()
                .describe(
                    "Optional proposed purchase amount in INR"
                )
        })
    }
);