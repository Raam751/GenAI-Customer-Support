// we made this file so that for basic calculations we can use it in other files. 
// and don't have to call gemini api for basic calculations.

import {expenses, monthlyBudget} from './data.js';

function roundMoney(value){
    return Math.round(value * 100) / 100;
}

export function getTotalExpenses(records = expenses) { // records is defaulted to expenses if not provided
    return roundMoney(
        records.reduce(
            (total, record) => total + record.amount, 0
        )
    )
}

// reduce() adds up the amounts of all expense records.

// filter() selects records belonging to a particular category.

// Map accumulates spending amounts by category.

export function getCategoryExpenses(category, records = expenses) {
    const normalizedCategory = category.trim().toLowerCase();

    const matchingExpenses = records.filter(
        expense => 
            expense.category.trim().toLowerCase() === 
            normalizedCategory
    )

    return {
        category: normalizedCategory,
        found: matchingExpenses.length > 0,
        total: getTotalExpenses(matchingExpenses),
        currency: "INR"
    }
}

export function getExpenseBreakdown(records = expenses) {

    const breakdown = new Map();

    for(const expense of records){

        const category = expense.category.trim().toLowerCase();

        const previousAmount = breakdown.get(category) ?? 0; // ?? means if breakdown.get(category) is null or undefined, then use 0

        breakdown.set(
            category,
            roundMoney(previousAmount + expense.amount)
        );
    }

    const categories = Object.fromEntries(breakdown);

    const highestCategory = [...breakdown.entries()]
    .sort((a, b) => b[1] - a[1])[0];

    return {
        categories,

        highestCategory: highestCategory ? {
            category: highestCategory[0],
            total: highestCategory[1]
        } : null,

        total: getTotalExpenses(records),
        currency: "INR"
    };
}

export function getBudgetStatus(
    proposedAmount,
    records = expenses,
    budget = monthlyBudget

){
    const total = getTotalExpenses(records);

    const remaining = roundMoney(budget - total);

    const result = {
        budget, 
        total, 
        remaining,
        currency: "INR"
    };

    if (proposedAmount !== undefined) {

        if (
            !Number.isFinite(proposedAmount) ||
            proposedAmount < 0
        ) {
            throw new Error("Invalid proposed amount");
        }

        const remainingAfterPurchase = roundMoney(
            remaining - proposedAmount
        );

        result.proposedAmount = proposedAmount;
        result.canAfford = remainingAfterPurchase >= 0;
        result.remainingAfterPurchase = remainingAfterPurchase;

        result.budgetExceededBy = Math.max(
            0,
            -remainingAfterPurchase
        );
    }

    return result;
}