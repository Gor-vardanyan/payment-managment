"use client";

import { usePaymentStore } from "@/store";
import { format } from "date-fns";
import { Download } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function TransactionsHistory() {
  const { history } = usePaymentStore();
  const [filter, setFilter] = useState<string | null>(null);

  const groupedTransactions = history.reduce((groups, transaction) => {
    const date = new Date(transaction.date);
    const monthYear = format(date, "MMMM yyyy");
    
    if (!groups[monthYear]) {
      groups[monthYear] = [];
    }
    
    groups[monthYear].push(transaction);
    return groups;
  }, {} as Record<string, typeof history>);

  const sortedMonths = Object.keys(groupedTransactions).sort((a, b) => {
    const dateA = new Date(a);
    const dateB = new Date(b);
    return dateB.getTime() - dateA.getTime();
  });

  const filteredMonths = filter 
    ? sortedMonths.filter(month => 
        groupedTransactions[month].some(transaction => 
          transaction.category === filter
        )
      )
    : sortedMonths;

  const categories = Array.from(new Set(history.map(transaction => transaction.category)));

  const totalSpent = history.reduce((sum, transaction) => sum + transaction.price, 0);

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold">Transaction History</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4 md:mt-0">
          <button 
            className={`px-4 py-2 rounded-md ${filter === null ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`}
            onClick={() => setFilter(null)}
          >
            All
          </button>
          {categories.map(category => (
            <button 
              key={category}
              className={`px-4 py-2 rounded-md ${filter === category ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-800'}`}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
          <button 
            className="ml-2 p-2 rounded-md bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
            title="Download transactions"
          >
            <Download className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Summary</h3>
          <span className="text-sm text-gray-500">{history.length} transactions total</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-500 text-sm">Total Spent</p>
            <p className="text-2xl font-bold text-red-600">${totalSpent.toFixed(2)}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-500 text-sm">Most Common Category</p>
            <p className="text-2xl font-bold">
              {categories.length > 0 
                ? categories.sort((a, b) => 
                    history.filter(t => t.category === b).length - 
                    history.filter(t => t.category === a).length
                  )[0]
                : "N/A"
              }
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-gray-500 text-sm">First Transaction</p>
            <p className="text-lg font-medium">
              {history.length > 0 
                ? format(new Date(history[history.length - 1].date), "MMM d, yyyy")
                : "No transactions"
              }
            </p>
          </div>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 mb-4">You haven&apos;t made any transactions yet.</p>
          <Link 
            href="/books" 
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        filteredMonths.length > 0 ? (
          filteredMonths.map(month => (
            <div key={month} className="mb-8">
              <h3 className="text-lg font-medium text-gray-700 mb-4">{month}</h3>
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Details
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {groupedTransactions[month]
                      .filter(transaction => filter ? transaction.category === filter : true)
                      .map(transaction => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{transaction.name}</div>
                            {transaction.description && (
                              <div className="text-xs text-gray-500 truncate max-w-xs">{transaction.description}</div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {format(new Date(transaction.date), "MMM d, yyyy")}
                            </div>
                            <div className="text-xs text-gray-500">
                              {format(new Date(transaction.date), "h:mm a")}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              {transaction.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {transaction.collectionLength > 0 && (
                              <span className="text-sm text-gray-500">{transaction.collectionLength} items</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                            -${transaction.price.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">No transactions found with the selected filter.</p>
            <button 
              onClick={() => setFilter(null)}
              className="mt-4 inline-block px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
            >
              Clear Filter
            </button>
          </div>
        )
      )}
    </div>
  );
}